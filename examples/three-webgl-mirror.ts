import { WebGLMirror } from 'slop3.js/three/webgl-mirror'
import { Plane, Vector3 } from 'three'

export function glass(height: number, width: number) {
  const plane = new Plane(new Vector3(0, 1, 0), -height)
  const mirror = new WebGLMirror(plane, { moving: .05, still: .125, maxWait: .25 })
  mirror.setSize(width, Math.round(width * 9 / 16))
  return mirror
}
