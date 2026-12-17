import { expect, test } from 'vitest'
import { FrameTimes } from '../src/render/frame-times.js'

test('attribute delayed frames to the preceding state and ignore inactive gaps', () => {
  const clock = new FrameTimes(['logic', 'view'] as const, 30, 18)
  expect(clock.begin('play', 0, 100)).toBeUndefined()
  clock.mark('logic', 106)
  clock.mark('view', 119)
  clock.mark('logic', 121)
  clock.done(122)
  const frame = clock.begin('pause', 28, 128, 125)
  expect(frame).toMatchObject({ state: 'play', gap: 28, cpu: 22, idle: 6, delay: 3, phases: [8, 13] })
  clock.breakFrameSequence()
  expect(clock.begin('play', 4000, 4128)).toBeUndefined()
  expect(clock.peakGap).toBe(28)
  expect(clock.peakCpu).toBe(22)
})
