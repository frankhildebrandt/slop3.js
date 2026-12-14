import { ShadowFocus } from 'slop3.js/three/shadow-focus'
import { Vector3 } from 'three'

export function trackSun(azimuth: number, texel: number) {
  const focus = new ShadowFocus(1 / 30)
  const sun = new Vector3(Math.cos(azimuth), .8, Math.sin(azimuth)).normalize()
  return (point: Vector3, seconds: number) => {
    const target = focus.snap(point.clone(), sun, texel)
    const redraw = focus.refresh(target, sun, seconds, texel * .8, .01)
    return { target, redraw }
  }
}
