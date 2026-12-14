import { reshapeGeometry } from 'slop3.js/three/reshape'
import { splitPolygon } from 'slop3.js/geometry/clip'
import type { BufferGeometry } from 'three'

export function trim(source: BufferGeometry, slope = .4, height = .5) {
  return reshapeGeometry(source, triangle => {
    const cut = splitPolygon(triangle, [slope, 1, 0, height])
    return [cut.inside]
  })
}
