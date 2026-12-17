import { WebGPUMirror } from 'slop3.js/three/webgpu-mirror'
import { Plane, Vector3 } from 'three/webgpu'
import { bool, positionWorld, vec2, vec3 } from 'three/tsl'

export function pool(height: number, width: number) {
  const plane = new Plane(new Vector3(0, 1, 0), -height)
  const mirror = new WebGPUMirror(plane, { moving: .05, still: .125, maxWait: .25 })
  mirror.setSize(width, Math.round(width * 9 / 16))
  const color = mirror.project(vec3(.1, .2, .4), positionWorld, vec2(0), bool(true))
  return { mirror, color }
}
