import { describe, expect, it } from 'vitest'
import type { Row, TableSource } from './dumpArchive.ts'
import { createPhaseResolver } from './phases.ts'
import { collectSources, reputationRank } from './sources.ts'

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

describe('quest mail', () => {
  it('is a reward, so what comes out of a mailed bundle can be had', async () => {
    // True Believers mails the Clippings, which hold the pattern (20547) that teaches the boots.
    const archive = tables({
      quest_template: [
        { ID: 8323, LogTitle: 'True Believers' },
        { ID: 8325, LogTitle: 'Sends nothing' },
      ],
      quest_template_addon: [{ ID: 8323, RewardMailTemplateID: 92 }, { ID: 8325, RewardMailTemplateID: 0 }],
      mail_loot_template: [{ Entry: 92, Item: 20469, Reference: 0, Chance: 100 }],
      item_loot_template: [{ Entry: 20469, Item: 20547, Reference: 0, Chance: 3 }],
      creature_queststarter: [{ id: 1, quest: 8323 }, { id: 1, quest: 8325 }],
      creature: [{ guid: 1, id: 1, map: 1 }],
    })
    const { sources } = await collectSources(archive, { log: () => {} })
    expect(sources.get(20469)).toEqual([{ type: 'quest', id: 8323, name: 'True Believers', maps: [1] }])
    expect(sources.get(20547)).toMatchObject([{ type: 'container', id: 20469, maps: [1] }])
  })
})

describe('quest costs', () => {
  it('are the items asked for, with counts, the money charged and the reputation needed', async () => {
    const archive = tables({
      quest_template: [
        // Libram of Constitution: among other things a Black Diamond and four of another item, and 30g.
        {
          ID: 4481,
          LogTitle: 'Libram of Constitution',
          RewardMoney: -300000,
          RequiredItemId1: 11754,
          RequiredItemCount1: 1,
          RequiredItemId2: 11952,
          RequiredItemCount2: 4,
          RewardItem1: 11642,
        },
        { ID: 8246, LogTitle: 'Signets of the Zandalar', RequiredItemId1: 19858, RequiredItemCount1: 15 },
        { ID: 1, LogTitle: 'Pays out', RewardMoney: 500 },
      ],
      quest_template_addon: [{ ID: 8246, RequiredMinRepFaction: 270, RequiredMinRepValue: 42000 }],
    })
    const { quests } = await collectSources(archive, { log: () => {} })
    expect(quests.get(4481)?.cost).toEqual({ items: [{ id: 11754, count: 1 }, { id: 11952, count: 4 }], money: 300000 })
    expect(quests.get(8246)?.cost).toEqual({ items: [{ id: 19858, count: 15 }] })
    expect(quests.get(8246)?.reputation).toEqual({ faction: 270, rank: 7 })
    expect(quests.get(1)?.cost).toBeUndefined()
  })

  it('rank reputation values as the game does', () => {
    expect(reputationRank(-42000)).toBe(0)
    expect(reputationRank(0)).toBe(3)
    expect(reputationRank(8999)).toBe(4)
    expect(reputationRank(9000)).toBe(5)
    expect(reputationRank(21000)).toBe(6)
    expect(reputationRank(42000)).toBe(7)
  })
})
