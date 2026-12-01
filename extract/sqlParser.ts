/**
 * Streaming parser for mysqldump-style table dumps.
 *
 * Each dump holds one `CREATE TABLE` statement followed by `INSERT INTO ... VALUES (...),(...);`
 * statements. The parser reads column names from the CREATE TABLE statement and emits each
 * VALUES tuple as an array. Values are numbers, strings, or null.
 *
 * It is a single-pass state machine, so chunks may split anywhere, including inside a string
 * or an escape sequence.
 */

export type SqlValue = string | number | null

export interface ParsedRowSink {
  onColumns(columns: string[]): void
  onRow(row: SqlValue[]): void
}

const enum State {
  /** Outside any statement we care about: scanning for CREATE TABLE or VALUES. */
  Scan,
  /** Inside a CREATE TABLE statement, collecting text until the closing `;`. */
  Create,
  /** Inside VALUES, between tuples: expecting `(`, `,` or `;`. */
  BetweenTuples,
  /** Inside a tuple, before a value. */
  BeforeValue,
  /** Inside an unquoted value (number, NULL, etc.). */
  Bare,
  /** Inside a quoted string. */
  Str,
  /** Just read a backslash inside a quoted string. */
  StrEscape,
  /** Just read a quote inside a quoted string: either the end or a doubled quote. */
  StrQuote,
  /** After a value, expecting `,` or `)`. */
  AfterValue,
}

const ESCAPES: Record<string, string> = {
  '0': '\0',
  b: '\b',
  n: '\n',
  r: '\r',
  t: '\t',
  Z: '\x1a',
}

export class SqlDumpParser {
  private state = State.Scan
  private scanBuf = ''
  private createBuf = ''
  /** The quote the CREATE statement is inside, if any, and whether the next character is escaped. */
  private createQuote: string | undefined
  private createEscape = false
  private token = ''
  private row: SqlValue[] = []
  private sink: ParsedRowSink

  constructor(sink: ParsedRowSink) {
    this.sink = sink
  }

  write(chunk: string): void {
    let i = 0
    const n = chunk.length
    while (i < n) {
      switch (this.state) {
        case State.Scan: {
          // Statements we skip (comments, SET, LOCK) never contain the keywords we look for in a
          // way that matters, so a small rolling buffer is enough.
          const ch = chunk[i++]!
          this.scanBuf += ch
          if (this.scanBuf.length > 64) this.scanBuf = this.scanBuf.slice(-32)
          if (this.scanBuf.endsWith('CREATE TABLE')) {
            this.state = State.Create
            this.createBuf = ''
            this.createQuote = undefined
            this.createEscape = false
            this.scanBuf = ''
          } else if (this.scanBuf.endsWith(' VALUES ') || this.scanBuf.endsWith(' VALUES(')) {
            this.scanBuf = ''
            if (ch === '(') {
              this.row = []
              this.state = State.BeforeValue
            } else {
              this.state = State.BetweenTuples
            }
          }
          break
        }
        case State.Create: {
          // The statement ends at a `;` outside quotes: column comments can hold one
          // (COMMENT 'Runes of Ascension, item 375250; computed').
          const start = i
          let end = -1
          for (; i < n; i++) {
            const ch = chunk[i]!
            if (this.createQuote) {
              if (this.createEscape) this.createEscape = false
              else if (ch === '\\') this.createEscape = true
              else if (ch === this.createQuote) this.createQuote = undefined
            } else if (ch === "'" || ch === '"' || ch === '`') {
              this.createQuote = ch
            } else if (ch === ';') {
              end = i
              break
            }
          }
          if (end === -1) {
            this.createBuf += chunk.slice(start)
          } else {
            this.createBuf += chunk.slice(start, end)
            i = end + 1
            this.sink.onColumns(parseCreateColumns(this.createBuf))
            this.state = State.Scan
          }
          break
        }
        case State.BetweenTuples: {
          const ch = chunk[i++]!
          if (ch === '(') {
            this.row = []
            this.state = State.BeforeValue
          } else if (ch === ';') {
            this.state = State.Scan
          }
          // `,` and whitespace between tuples are ignored.
          break
        }
        case State.BeforeValue: {
          const ch = chunk[i++]!
          if (ch === "'") {
            this.token = ''
            this.state = State.Str
          } else if (ch === ' ' || ch === '\n' || ch === '\r' || ch === '\t') {
            // skip
          } else if (ch === ')') {
            // Empty tuple: only valid for zero-column tables.
            this.finishRow()
          } else {
            this.token = ch
            this.state = State.Bare
          }
          break
        }
        case State.Bare: {
          // Fast path: scan to the next delimiter.
          let j = i
          while (j < n) {
            const c = chunk.charCodeAt(j)
            if (c === 44 /* , */ || c === 41 /* ) */) break
            j++
          }
          this.token += chunk.slice(i, j)
          i = j
          if (j < n) {
            this.row.push(parseBare(this.token.trim()))
            this.state = State.AfterValue
          }
          break
        }
        case State.Str: {
          let j = i
          while (j < n) {
            const c = chunk.charCodeAt(j)
            if (c === 92 /* \ */ || c === 39 /* ' */) break
            j++
          }
          this.token += chunk.slice(i, j)
          i = j
          if (j < n) {
            this.state = chunk.charCodeAt(j) === 92 ? State.StrEscape : State.StrQuote
            i++
          }
          break
        }
        case State.StrEscape: {
          const ch = chunk[i++]!
          this.token += ESCAPES[ch] ?? ch
          this.state = State.Str
          break
        }
        case State.StrQuote: {
          if (chunk[i] === "'") {
            // Doubled quote: a literal quote character.
            this.token += "'"
            i++
            this.state = State.Str
          } else {
            this.row.push(this.token)
            this.state = State.AfterValue
          }
          break
        }
        case State.AfterValue: {
          const ch = chunk[i++]!
          if (ch === ',') {
            this.state = State.BeforeValue
          } else if (ch === ')') {
            this.finishRow()
          }
          break
        }
      }
    }
  }

  /** Call after the last chunk. Throws if the dump ended mid-statement. */
  end(): void {
    if (this.state !== State.Scan) {
      throw new Error(`SQL dump ended inside a statement (state ${this.state})`)
    }
  }

  private finishRow(): void {
    this.sink.onRow(this.row)
    this.row = []
    this.state = State.BetweenTuples
  }
}

function parseBare(token: string): SqlValue {
  if (token === 'NULL') return null
  const num = Number(token)
  if (token !== '' && !Number.isNaN(num)) return num
  // Hex literals (0x...) and anything else are kept as raw text.
  return token
}

/** Extracts column names, in order, from the body of a CREATE TABLE statement. */
export function parseCreateColumns(createBody: string): string[] {
  const columns: string[] = []
  // The first line holds the table name (" `name` ("), not a column.
  for (const line of createBody.split('\n').slice(1)) {
    const m = /^\s*`([^`]+)`\s/.exec(line)
    if (m) columns.push(m[1]!)
  }
  return columns
}
