import { Path2 } from 'slop3.js/geometry/path'

export function trail(bend = 95, steps = 16) {
  const points = [[-252, 112], [-161, -85], [-76, -42], [45, bend],
    [163, -124], [246, -65]] as const
  const path = new Path2(points)
  const markers = Array.from({ length: steps + 1 }, (_, i) => path.at(path.length * i / steps))
  return { path, points, markers }
}
