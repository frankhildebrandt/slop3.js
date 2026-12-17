import { ShadowMap } from 'slop3.js/three/shadow-map'
import { Vector3 } from 'three'

export function daylight(radius: number, elevation: number) {
  const map = new ShadowMap(.05, 120)
  map.configure(true, radius, 1024, 2)
  const direction = new Vector3(Math.cos(elevation), Math.sin(elevation), 0)
  map.aim(new Vector3(2, 1, 0), direction, 0, .5, .01)
  return map
}
