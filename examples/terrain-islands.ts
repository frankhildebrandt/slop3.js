import { IslandShape } from 'slop3.js/terrain/islands'

export function archipelago(seed: number, tide: number) {
  const islands = new IslandShape(seed, 256, 'archipelago', 192)
  return Array.from({ length: 96 * 72 }, (_, i) =>
    islands.inlandDistance(i % 96 * 256 / 96 - 128, Math.floor(i / 96) * 192 / 72 - 96) - tide)
}
