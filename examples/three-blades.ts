import { bladeGeometry } from 'slop3.js/three/blades'
import { Sphere, Vector3 } from 'three'

export function reed(segments: number, height: number) {
  const rows = Float32Array.of(0, 0, 0, height, 0, .13, 1)
  const envelope = new Sphere(new Vector3(), height + 1)
  return bladeGeometry(rows, segments, envelope)
}
