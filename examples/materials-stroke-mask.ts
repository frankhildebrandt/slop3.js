import { strokeMask, strokeStage } from 'slop3.js/materials/stroke-mask'

const veins = [
  [[19, 0], [24, 9], [22, 14], [29, 22], [27, 28]],
  [[27, 28], [19, 32], [16, 39], [8, 42], [0, 51]],
  [[27, 28], [33, 34], [30, 43], [36, 51], [33, 63]],
  [[22, 14], [16, 13], [11, 19], [0, 17]],
  [[30, 43], [42, 40], [47, 33], [55, 32], [63, 25]],
  [[42, 40], [49, 45], [48, 49], [59, 59]],
  [[55, 32], [54, 20], [48, 13], [51, 0]],
] as const

export function seams(scale = 1) {
  const lines = veins.map(path => path.map(([x, y]) => [x * scale, y * scale] as const))
  return strokeMask(64 * scale, lines)
}
export const reveal = (progress: number) => strokeStage(progress, veins.length)
