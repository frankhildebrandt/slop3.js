import { faceSurface } from 'slop3.js/geometry/drape'

export function decal(center: number, lift: number) {
  const surface = faceSurface({
    points: [-1, -1, 0, 0, -1, 1, 1, -1, 0, -1, 1, 0, 0, 1, 1, 1, 1, 0],
    triangles: [0, 1, 3, 0, 1, 4, 3, 0, 1, 2, 4, 0, 2, 5, 4, 0],
  }, 0)
  return surface.drape([[center - .55, -.45], [center + .55, -.45], [center, .6]], lift)
}
