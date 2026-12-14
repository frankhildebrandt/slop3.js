import { tile } from '../core/light-drawing.js'

export function open(x: number, z: number) {
  return x > 0 && x < 18 && z > 0 && z < 10 &&
    !(x === 6 && z !== 5 && z !== 9 || x === 12 && z > 2 && z !== 7 ||
      z === 7 && x >= 9 && x < 12 || z === 3 && x >= 14 || z === 8 && x < 4)
}

export const point = (x: number, z: number) => [(x - 9.5) * 29, (z - 5.5) * 29] as const

export function maze(ctx: CanvasRenderingContext2D, color: (x: number, z: number) => string) {
  for (let z = 0; z < 11; z++) for (let x = 0; x < 19; x++) {
    const at = point(x + .5, z + .5)
    if (open(x, z)) tile(ctx, at, 26, color(x, z))
    else {
      tile(ctx, at, 28, '#344a73')
      tile(ctx, [at[0], at[1] - 5], 27, '#6688ac')
    }
  }
}
