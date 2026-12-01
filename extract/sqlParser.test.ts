import { describe, expect, it } from 'vitest'
import { SqlDumpParser, type SqlValue } from './sqlParser.ts'

function parse(sql: string, chunkSize = sql.length) {
  let columns: string[] = []
  const rows: SqlValue[][] = []
  const p = new SqlDumpParser({ onColumns: (c) => (columns = c), onRow: (r) => rows.push(r) })
  for (let i = 0; i < sql.length; i += chunkSize) p.write(sql.slice(i, i + chunkSize))
  p.end()
  return { columns, rows }
}

const DUMP = `-- header comment
SET NAMES utf8mb4;
CREATE TABLE \`t\` (
  \`entry\` int unsigned NOT NULL,
  \`name\` varchar(255) NOT NULL DEFAULT '',
  \`ratio\` float DEFAULT NULL,
  PRIMARY KEY (\`entry\`)
) ENGINE=InnoDB;
INSERT INTO \`t\` VALUES (1,'Crown of Prophecy',1.5),(2,'It\\'s a (test), ok',NULL),(3,'a''b\\\\c\\nd',-2e3);
INSERT INTO \`t\` VALUES (4,'',0);
`

describe('SqlDumpParser', () => {
  it('reads columns and rows', () => {
    const { columns, rows } = parse(DUMP)
    expect(columns).toEqual(['entry', 'name', 'ratio'])
    expect(rows).toEqual([
      [1, 'Crown of Prophecy', 1.5],
      [2, "It's a (test), ok", null],
      [3, "a'b\\c\nd", -2000],
      [4, '', 0],
    ])
  })

  it('handles chunks split at every position', () => {
    const expected = parse(DUMP)
    for (const size of [1, 2, 3, 7, 13]) {
      expect(parse(DUMP, size)).toEqual(expected)
    }
  })

  it('rejects a truncated dump', () => {
    expect(() => parse("CREATE TABLE `t` (\n  `a` int\n);\nINSERT INTO `t` VALUES (1,'x")).toThrow()
  })

  it('ends a CREATE statement only at a semicolon outside quotes', () => {
    const sql =
      "CREATE TABLE `w` (\n  `cost` int COMMENT 'Runes, item 375250; computed',\n  `unlock` int DEFAULT '0'\n);\nINSERT INTO `w` VALUES (5000,14834);\n"
    expect(parse(sql)).toEqual({ columns: ['cost', 'unlock'], rows: [[5000, 14834]] })
  })
})
