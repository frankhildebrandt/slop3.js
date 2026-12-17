import { FrameStats } from 'slop3.js/render/pacing'

export function pacing(interval: number, stall: number) {
  const stats = new FrameStats()
  let now = 0
  for (let i = 0; !stats.frame(now); i++) now += interval + (i === 3 ? stall : 0)
  return [stats.fps, stats.longestMs, stats.slowFrames]
}
