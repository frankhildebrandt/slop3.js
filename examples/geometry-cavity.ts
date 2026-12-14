import { surfaceCavity } from 'slop3.js/geometry/cavity'

export const creases = surfaceCavity(
  [0, -.3, 0, -1, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, -1],
  [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0],
  [0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 1],
  { passes: 1 },
)
