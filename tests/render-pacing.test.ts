import { expect, test } from 'vitest'
import { FrameStats, measureRefreshRate } from '../src/render/pacing.js'

test('a late frame affects the worst frame and slow count but not median refresh', async () => {
  const stats = new FrameStats()
  for (let i = 0; i <= 980; i += 20) stats.frame(i)
  expect(stats.frame(1020)).toBe(true)
  expect([stats.longestMs, stats.slowFrames, stats.fps]).toEqual([40, 1, 49])
  const times = [0, 20, 64, 84]
  expect(await measureRefreshRate(3, tick => tick(times.shift()!))).toBe(50)
})
