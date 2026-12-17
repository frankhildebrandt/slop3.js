import { expect, test } from 'vitest'
import { ChartViewport } from '../src/navigation/viewport.js'

test('fit, pan and cursor anchored zoom preserve round trips', () => {
  const view = new ChartViewport()
  view.width = 800
  view.height = 400
  view.fit([[-100, 0], [100, 0]], 100, 15, 5)
  view.translate(-20, 7)
  const anchor = view.project([100, 0])
  expect(anchor).toEqual([680, 207])
  view.zoomAt(anchor, 3, 1, 6)
  expect(view.scale).toBe(6)
  const [x, y] = view.unproject(anchor)
  expect(x).toBeCloseTo(100)
  expect(y).toBeCloseTo(0)
  expect(view.project([100, 0])).toEqual(anchor)
})
