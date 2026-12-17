import { renderFloat, renderVector } from 'slop3.js/three/render-uniforms'
import { Vector2 } from 'three/webgpu'

export function field(strength: () => number) {
  let origin = new Vector2()
  const wave = renderVector(() => origin)
  return {
    center: wave,
    amplitude: renderFloat(strength),
    move(x: number) { origin = new Vector2(x, .5) },
  }
}
