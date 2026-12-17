import { mountainSpine } from 'slop3.js/terrain/ridge'

export function ridge(width: number, clearing: number) {
  const land = {
    width, depth: 240, scale: 1,
    inlandDistance: (x: number, z: number) => Math.min(width / 2 - Math.abs(x), 120 - Math.abs(z)),
  }
  return mountainSpine(land, [60, 30], clearing)
}
