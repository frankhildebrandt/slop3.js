import { expect, test } from 'vitest'
import { FieldPlan } from '../src/lighting/field-plan.js'

test('tracks the center of a signed focus chunk and preserves pending work until invalidation', () => {
  const plan = new FieldPlan(16, 64, 32)
  expect(plan.follow([-.1, 9, 6])).toEqual([-40, -8, -24])
  expect(plan.follow([-3, 11, 13])).toBeUndefined()
  expect(plan.follow([-3, 11, 13], true)).toEqual([-40, -8, -24])
  expect(plan.follow([0, 16, -1])).toEqual([-24, 8, -40])
  plan.reset()
  expect(plan.follow([0, 16, -1])).toBeDefined()
})

test('compares lights as a multiset and columns by coordinate and revision, without holding caller data', () => {
  const plan = new FieldPlan(4, 8, 4, 12)
  const a = { cell: [0, 0, 0] as const, tone: 1 }
  const b = { cell: [0, 1, 0] as const, tone: 0 }
  const column = { x: 0, z: 0, revision: 7 }
  plan.follow([0, 0, 0])
  expect(plan.changed([a, b], [column])).toBe(true)
  expect(plan.changed([b, a], [column])).toBe(false)
  column.x++
  expect(plan.changed([b, a], [column])).toBe(true)
  column.revision++
  expect(plan.changed([b, a], [column])).toBe(true)
  a.tone++
  expect(plan.changed([b, a], [column])).toBe(true)
  expect(plan.changed([a, a, b], [column])).toBe(true)
  plan.reset()
  plan.follow([0, 0, 0])
  expect(plan.changed([a, a, b], [column])).toBe(true)
  expect(() => plan.changed([{ ...a, cell: [6, 1, 0] }], [])).toThrow(RangeError)
})
