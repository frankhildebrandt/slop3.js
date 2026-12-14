import { tileNoise, noiseTile } from 'slop3.js/materials/tile-noise'

export function strata(side: number, seed = 7) {
  return noiseTile(side, [
    { cells: 4, seed, weight: .56 },
    { cells: 11, seed: seed + 3, weight: .30 },
    { cells: 32, seed: seed + 7, weight: .14 },
  ])
}

export const ripple = (u: number, v: number) => tileNoise(u, v, 8, 17)
