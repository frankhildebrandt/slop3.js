import { RiverChannel, riverbed } from 'slop3.js/terrain/river'

export function river(mouth: number, height: number) {
  const channel = new RiverChannel([[0, height, 0], [32, 3, 10], [64, 0, 0]], mouth, 0)
  return Array.from({ length: 64 * 32 }, (_, i) => {
    const sample = channel.sample(i % 64, Math.floor(i / 64) - 12)
    return sample ? riverbed(14, sample, 0) : 14
  })
}
