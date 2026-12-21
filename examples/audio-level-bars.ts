import { levelBars } from 'slop3.js/audio/level-bars'

/** Balance a pair of normalized meter readings before reducing them to a seek strip. */
export function strip(count: number, balance: number) {
  const levels = Float32Array.from({ length: 240 }, (_, i) => {
    const low = Math.exp(-(i % 60) / 17)
    const high = Math.exp(-((i + 15) % 30) / 7)
    return low * (1 - balance) + high * balance
  })
  return levelBars(levels, count)
}
