import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { SpecInfo } from '../../src/data/schema.ts'
import { DbcFile } from './dbc.ts'

/** ChrClasses.dbc: ID, and the class token ("BARBARIAN") the specs and colours use. */
const CLASS = { id: 0, token: 55 } as const
/**
 * ChrSpecs.dbc (CoAC's client): ID, class token, icon, primary stat, power, name, description, and
 * the spec's order within its class.
 */
const SPEC = { id: 0, classToken: 1, icon: 3, primaryStat: 8, power: 18, name: 29, description: 46, order: 63 } as const

export interface ClassClientInfo {
  /** Class token by class ID. */
  tokens: Map<number, string>
  /** Specs by class token, in the game's order. */
  specs: Map<string, SpecInfo[]>
  colors: Record<string, string>
  icons: Record<string, string>
}

/** Reads what the client says about classes: tokens, specs, colours and icons. Missing files give empty maps. */
export function readClassClientInfo(dbcDir: string): ClassClientInfo {
  const tokens = new Map<number, string>()
  const specs = new Map<string, SpecInfo[]>()
  const classes = join(dbcDir, 'ChrClasses.dbc')
  if (existsSync(classes)) {
    const d = DbcFile.read(classes)
    for (let r = 0; r < d.records; r++) tokens.set(d.uint(r, CLASS.id), d.string(r, CLASS.token))
  }
  const specFile = join(dbcDir, 'ChrSpecs.dbc')
  if (existsSync(specFile)) {
    const d = DbcFile.read(specFile)
    const ordered: { token: string; order: number; spec: SpecInfo }[] = []
    for (let r = 0; r < d.records; r++) {
      const name = d.string(r, SPEC.name)
      if (!name) continue
      const icon = d.string(r, SPEC.icon)
      const description = d.string(r, SPEC.description)
      const primaryStat = d.string(r, SPEC.primaryStat)
      ordered.push({
        token: d.string(r, SPEC.classToken),
        order: d.uint(r, SPEC.order),
        spec: {
          id: d.uint(r, SPEC.id),
          name,
          ...(icon && { icon }),
          ...(primaryStat && primaryStat !== 'None' && { primaryStat }),
          ...(description && { description }),
        },
      })
    }
    ordered.sort((a, b) => a.order - b.order || a.spec.id - b.spec.id)
    for (const { token, spec } of ordered) {
      let list = specs.get(token)
      if (!list) specs.set(token, (list = []))
      list.push(spec)
    }
  }
  const uiFile = join(dbcDir, 'client-ui.json')
  const ui = existsSync(uiFile)
    ? (JSON.parse(readFileSync(uiFile, 'utf8')) as { classColors?: Record<string, string>; classIcons?: Record<string, string> })
    : {}
  return { tokens, specs, colors: ui.classColors ?? {}, icons: ui.classIcons ?? {} }
}
