import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { inferCreatureMaps, scriptInstances } from './placement.ts'

function fakeServer(): string {
  const root = mkdtempSync(join(tmpdir(), 'coa-scripts-'))
  const bwl = join(root, 'src/server/scripts/EasternKingdoms/BlackwingLair')
  mkdirSync(bwl, { recursive: true })
  writeFileSync(
    join(bwl, 'blackwing_lair.h'),
    '#define BWLScriptName "instance_blackwing_lair"\n' +
      '#define RegisterBlackwingLairCreatureAI(ai_name) RegisterCreatureAIWithFactory(ai_name, GetBlackwingLairAI)\n',
  )
  writeFileSync(join(bwl, 'boss_old.cpp'), '#include "blackwing_lair.h"\nvoid AddSC() { new boss_old_style(); }\n')
  const mod = join(root, 'modules/mod-raid/src')
  mkdirSync(mod, { recursive: true })
  writeFileSync(join(mod, 'boss_nefarian_coa.cpp'), 'void AddSC() { RegisterBlackwingLairCreatureAI(boss_nefarian_coa); }\n')
  writeFileSync(join(mod, 'npc_elsewhere.cpp'), 'void AddSC() { RegisterCreatureAI(npc_elsewhere); }\n')
  return root
}

describe('scriptInstances', () => {
  it('finds scripts registered through an instance macro or in a file including its header', () => {
    const result = scriptInstances(fakeServer())
    expect(result.get('boss_nefarian_coa')).toBe('instance_blackwing_lair')
    expect(result.get('boss_old_style')).toBe('instance_blackwing_lair')
    expect(result.has('npc_elsewhere')).toBe(false)
  })
})

describe('inferCreatureMaps', () => {
  it('places creatures by script, then by summoner, following chains', () => {
    const inferred = inferCreatureMaps({
      creatureMaps: new Map([[1, new Set([0])]]),
      objectMaps: new Map([[50, new Set([1])]]),
      creatureScripts: new Map([[10, 'boss_nefarian_coa']]),
      scriptInstance: new Map([['boss_nefarian_coa', 'instance_blackwing_lair']]),
      instanceMap: new Map([['instance_blackwing_lair', 469]]),
      summons: [
        { entry: 12, summoner: { creature: 11 } }, // listed before its summoner is placed
        { entry: 11, summoner: { creature: 10 } },
        { entry: 13, summoner: { object: 50 } },
        { entry: 14, summoner: { map: 409 } },
        { entry: 1, summoner: { map: 409 } }, // already spawned: left alone
      ],
    })
    expect([...inferred.get(10)!]).toEqual([469])
    expect([...inferred.get(11)!]).toEqual([469])
    expect([...inferred.get(12)!]).toEqual([469])
    expect([...inferred.get(13)!]).toEqual([1])
    expect([...inferred.get(14)!]).toEqual([409])
    expect(inferred.has(1)).toBe(false)
  })
})
