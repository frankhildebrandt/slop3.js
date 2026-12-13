import { expect, test, vi } from 'vitest'
import { IndexLayout } from '../src/ranges.js'
import type { Span } from '../src/ranges.js'

const a = { start: 0, count: 3 }
const b = { start: 3, count: 6 }
const c = { start: 9, count: 3 }
const d = { start: 12, count: 3 }

function fixture() {
  const layout = new IndexLayout(15, 15)
  const buffer = {}
  const copy = vi.fn()
  function draw(spans: Span[], target = buffer) {
    const count = spans.reduce((sum, span) => sum + span.count, 0)
    expect(layout.fits(count)).toBe(true)
    const start = layout.start(spans, count)
    layout.write(spans, start, target, copy)
    return start
  }
  function begin() {
    copy.mockClear()
    layout.begin()
  }
  return { layout, draw, copy, begin }
}

test('culling and then restoring the head can keep the entire suffix in place', () => {
  const { begin, draw, copy } = fixture()
  begin()
  expect(draw([a, b, c])).toBe(15)
  expect(copy.mock.calls).toEqual([[0, 15, 12]])
  begin()
  expect(draw([b, c])).toBe(18)
  expect(copy).not.toHaveBeenCalled()
  begin()
  expect(draw([a, b, c])).toBe(15)
  expect(copy.mock.calls).toEqual([[0, 15, 3]])
})

test('alignment prefers the edge with more hits without overlapping an earlier run', () => {
  const { begin, draw, copy, layout } = fixture()
  begin()
  draw([a, d, b, c])
  begin()
  expect(draw([a, b, c])).toBe(18)
  expect(copy.mock.calls).toEqual([[0, 18, 3]])
  expect(layout.fits(3)).toBe(false)
  begin()
  expect(draw([c, d])).toBe(15)
  expect(draw([a, b])).toBe(21)
  expect(copy.mock.calls).toEqual([[9, 15, 6], [0, 21, 9]])
})

test('an overwritten range cannot hit an older placement or survive a GPU buffer replacement', () => {
  const { begin, draw, copy } = fixture()
  begin()
  draw([a, b])
  begin()
  draw([d, b])
  begin()
  draw([a, b])
  expect(copy.mock.calls).toEqual([[0, 15, 3]])
  begin()
  draw([a, b], {})
  expect(copy.mock.calls).toEqual([[0, 15, 9]])
})
