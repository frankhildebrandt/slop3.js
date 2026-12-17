import { PredictionClock } from 'slop3.js/simulation/prediction'

export function estimatedTime(delayMs: number, limit: number) {
  const clock = new PredictionClock(limit)
  clock.receive(10, 0, true)
  return clock.sample(delayMs)
}
