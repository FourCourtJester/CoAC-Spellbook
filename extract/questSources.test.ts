import { describe, expect, it } from 'vitest'
import type { Row, TableSource } from './dumpArchive.ts'
import { createPhaseResolver } from './phases.ts'
import { collectSources } from './sources.ts'

/** Tables in memory; any table not given is empty. */
function tables(data: Record<string, Row[]>): TableSource {
  return {
    has: (t) => t in data,
    readTable: async (t, onRow) => {
      const rows = data[t] ?? []
      rows.forEach(onRow)
      return { columns: Object.keys(rows[0] ?? {}), rows: rows.length }
    },
    loadTable: async (t) => data[t] ?? [],
    close: () => {},
  }
}

describe('quest start items', () => {
  it('count as given by the quest, not as something the quest needs', async () => {
    // Call of Water: the quest hands out a waterskin (7813) and takes it back, rewarding 100.
    const archive = tables({
      quest_template: [{ ID: 96, LogTitle: 'Call of Water', StartItem: 7813, RequiredItemId1: 7813, RewardItem1: 100 }],
      creature_queststarter: [{ id: 1, quest: 96 }],
      creature: [{ guid: 1, id: 1, map: 1 }],
    })
    const { sources, quests } = await collectSources(archive, { log: () => {} })
    expect(quests.get(96)?.requires).toEqual([])
    expect(sources.get(7813)).toEqual([{ type: 'quest', id: 96, name: 'Call of Water', maps: [1], given: true }])
    const { itemPhase } = createPhaseResolver(sources, quests, () => 1)
    expect(itemPhase(7813)).toBe(1)
    expect(itemPhase(100)).toBe(1)
  })

  it("prefer a quest's own PrevQuestID over other quests' offer-next links", async () => {
    const archive = tables({
      quest_template: [
        { ID: 993, LogTitle: 'A Lost Master' },
        { ID: 988, LogTitle: '<UNUSED>', RewardNextQuest: 995 },
        { ID: 995, LogTitle: 'Escape Through Stealth' },
        { ID: 20, LogTitle: 'First', RewardNextQuest: 21 },
        { ID: 21, LogTitle: 'Offered after First' },
      ],
      quest_template_addon: [{ ID: 995, PrevQuestID: 993 }],
    })
    const { quests } = await collectSources(archive, { log: () => {} })
    expect(quests.get(995)?.prerequisites).toEqual([993])
    expect(quests.get(21)?.prerequisites).toEqual([20])
  })
})
