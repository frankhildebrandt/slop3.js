import { pathClear, orientedOverlap } from 'slop3.js/physics/obstacles'

export function crossing(x: number, angle: number) {
  const free = (p: [number, number, number]) => !orientedOverlap([0, 0, 0], angle, 1, 3, 0, 2, p,
    [[p[0] - .25, 0, p[2] - .25], [p[0] + .25, 1.7, p[2] + .25]])
  return { free: free([x, 0, 0]), passage: pathClear([[x, 0, -5], [x, 0, 5]], .2, free) }
}
