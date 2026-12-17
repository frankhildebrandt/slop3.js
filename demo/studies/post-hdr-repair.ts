import { cleanEdges } from '../../examples/post-hdr-repair.js'
import type { DemoContext } from '../context.js'
import { exhibit } from './courtyard-gl.js'
import { hdrTarget, ScreenPainter, screenMaterial } from 'slop3.js/three/screen-pass'

/** Salt the source with isolated invalid samples so the bypass exposes individual broken texels. */
const corrupt = /* glsl */ `
  varying vec2 vUv;
  uniform sampler2D frame;
  uniform float amount;

  void main() {
    vec2 p = floor(gl_FragCoord.xy);
    float n = fract(sin(dot(p, vec2(12.9898, 78.233))) * 4321.17);
    gl_FragColor = n < amount * .22 ? vec4(uintBitsToFloat(0x7fc00000u)) : texture2D(frame, vUv);
  }
`

export default function preview(demo: DemoContext) {
  exhibit(demo, ({ gl, input, output, width, height }) => {
    const painter = new ScreenPainter()
    const source = hdrTarget(width, height)
    const pass = cleanEdges(gl, output)
    const amount = { value: .4 }
    const salt = screenMaterial('Invalid samples', corrupt, { amount, frame: { value: input.texture } })
    let repair = true
    return {
      prepare(value, _, active) {
        repair = active
        amount.value = value
      },
      draw() {
        painter.draw(gl, salt, source)
        return repair ? pass.draw(source.texture) : source.texture
      },
      dispose() {
        salt.dispose()
        source.dispose()
        painter.dispose()
        pass.dispose()
      },
      bypass: false,
    }
  }, 'Invalid pixels', .85)
}
