import { noise, seedHash } from 'slop3.js/terrain/noise'

export function ridgeline(name: string, scale: number) {
  const seed = seedHash(name)
  return Array.from({ length: 65 }, (_, i) => noise((i - 32) / scale, 4.5, seed))
}
