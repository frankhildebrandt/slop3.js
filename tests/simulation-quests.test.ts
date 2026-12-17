import { expect, test } from 'vitest'
import { QuestLog } from '../src/simulation/quests.js'

test('sparse counters update once per change and completed objectives cannot be reopened', () => {
  let changes = 0
  const quests = new QuestLog({ quests: 2, objectives: 4, tally: 10 }, new Map(), () => { changes++ })
  expect(quests.accept('bridge')).toBe(true)
  expect(quests.mark('bridge', 4)).toBe(false)
  expect(quests.mark('bridge', 1)).toBe(true)
  expect(quests.mark('bridge', 1)).toBe(false)
  expect(quests.count('bridge', 2, 1)).toBe(1)
  expect(quests.count('bridge', 2, 1)).toBeUndefined()
  expect(quests.snapshot().bridge.tally).toEqual([0, 0, 1])
  expect(quests.complete('bridge')).toBe(true)
  expect(quests.abandon('bridge')).toBe(false)
  expect(quests.accept('bridge')).toBe(false)
  expect(changes).toBe(4)
})
