import { subtractConvex, type ClipPlane } from 'slop3.js/geometry/clip'

export function aperture(face: number[][], radius: number, turn = 0) {
  const cutter = Array.from({ length: 6 }, (_, i): ClipPlane => {
    const angle = turn + i * Math.PI / 3
    return [Math.cos(angle), Math.sin(angle), 0, radius]
  })
  return subtractConvex(face, cutter)
}

export const frame = aperture([
  [-1, -1, 0], [1, -1, 0], [1, 1, 0], [-1, 1, 0],
], .5)
