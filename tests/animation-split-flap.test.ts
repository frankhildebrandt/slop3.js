import { expect, test } from 'vitest'
import { departureBoard } from '../examples/animation-split-flap.js'
import { splitFlap } from '../src/animation/split-flap.js'

test('whole positions hold just the two halves of one card', () => {
  for (const [position, index] of [[0, 0], [1, 1], [6, 0], [-1, 5], [-12, 0], [25, 1]]) {
    expect(splitFlap(position, 6)).toEqual({ upper: index, lower: index, leaf: null })
  }
})

test('the falling top of the old card reveals the bottom of the next one', () => {
  const first = splitFlap(5.25, 6)
  expect(first).toMatchObject({ upper: 0, lower: 5, leaf: { half: 'upper', index: 5 } })
  expect(first.leaf!.angle).toBeCloseTo(Math.PI / 4)
  const edge = splitFlap(5.5, 6).leaf!
  expect(edge.height).toBeCloseTo(0)
  expect(edge.depth).toBe(1)
  const last = splitFlap(5.75, 6)
  expect(last).toMatchObject({ upper: 0, lower: 5, leaf: { half: 'lower', index: 0 } })
  expect(last.leaf!.height).toBeCloseTo(first.leaf!.height)
  expect(splitFlap(-.75, 6)).toEqual(first)
})

test('the tip follows the hinge in either direction and the card count stays exact', () => {
  const count = Number.MAX_SAFE_INTEGER
  expect(splitFlap(count - 2, count).lower).toBe(count - 2)
  for (let i = 1; i < 128; i++) {
    const position = i / 128
    const leaf = splitFlap(position, 2).leaf!
    expect(Math.hypot(leaf.height, leaf.depth)).toBeCloseTo(1, 12)
    expect(leaf.angle).toBeGreaterThan(0)
    expect(leaf.angle).toBeLessThan(Math.PI)
    expect(splitFlap(position - 4, 2).leaf).toEqual(leaf)
  }
})

test('invalid wheels and times fail before a card can be addressed', () => {
  for (const count of [NaN, Infinity, 1.5, 1, 0, -6, 2 ** 53]) expect(() => splitFlap(0, count)).toThrow(RangeError)
  for (const t of [NaN, Infinity, -Infinity]) expect(() => splitFlap(t, 3)).toThrow(RangeError)
})

test('the station display staggers letters and wraps cleanly', () => {
  const board = departureBoard(.25)
  expect(board[0].leaf).not.toBeNull()
  expect(board.at(-1)!.leaf).toBeNull()
  expect(departureBoard(7.5)).toEqual(departureBoard(0))
  expect(departureBoard(1.5).every(card => card.lower === 1 && card.leaf === null)).toBe(true)
})
