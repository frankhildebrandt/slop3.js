import { GridTrack } from 'slop3.js/geometry/grid-track'

export function route(radius: number, progress: number) {
  const path = new GridTrack([[0, 4], [6, 4], [6, 0], [12, 0]], radius)
  return { points: Array.from({ length: 81 }, (_, i) => path.at(i / 80 * path.length)),
    car: path.at(progress * path.length) }
}
