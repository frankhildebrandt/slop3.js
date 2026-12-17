import { impact, crackle, granularTap } from 'slop3.js/audio/textures'

export function percussion(seed: number, pitch: number) {
  const rate = 22050
  const body = impact(rate, .65, seed, [5100, 220], [pitch, 45])
  const hiss = crackle(rate, .4, seed, 1900, 16)
  const tap = granularTap(rate, seed, pitch)
  return body.map((v, i) => .6 * v + .5 * (hiss[i] ?? 0) + .4 * (tap[i] ?? 0))
}
