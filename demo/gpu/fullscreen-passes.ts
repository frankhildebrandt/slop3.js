import { uniform, uv, vec2, vec3, wgslFn } from 'three/tsl'
import { colorSplit } from '../../examples/three-fullscreen-passes.js'
import type { DemoContext } from '../context.js'
import { view } from './three.js'

const lens = wgslFn(`
  fn lens(p: vec2f, phase: f32) -> vec3f {
    let radius = length(p);
    let angle = atan2(p.y, p.x);
    let wave = cos(9. * angle + phase + 3. * radius);
    let band = radius - .52 - .19 * wave;
    let ribbon = 1. - smoothstep(.03, .14, abs(band));
    let rim = exp(-300. * pow(abs(radius - .88), 2.));
    let edge = exp(-1700. * pow(abs(band - .11), 2.));
    let iris = smoothstep(.07, .09, radius) * (1. - smoothstep(.18, .22, radius));
    let tint = mix(vec3f(.08,.35,1.), vec3f(1.,.27,.12), .5 + .5 * cos(angle * 3. - phase));
    return vec3f(.015,.027,.11) + tint * (ribbon + .7 * rim) + vec3f(.38,.87,1.) * (edge + iris);
  }
`)

/** Rebuild the node graph only when the drawing-buffer dimensions change. */
export default async function fullscreenPasses(demo: DemoContext) {
  const { renderer, animate } = await view(demo, 1, 1)
  demo.signal.throwIfAborted()
  const shift = demo.slider('Split in pixels', 0, 30, 6)
  const contrast = demo.slider('Contrast', .4, 1.6, 1, .05)
  const motion = demo.toggle('Animate', true)
  let chain: ReturnType<typeof colorSplit> | undefined
  const phase = uniform(0)
  let width = 0, height = 0
  demo.onDispose(() => chain?.dispose())
  animate(dt => {
    if (!chain || width !== demo.canvas.width || height !== demo.canvas.height) {
      chain?.dispose()
      width = demo.canvas.width
      height = demo.canvas.height
      renderer.setSize(width, height, false)
      const p = uv().sub(.5).mul(vec2(width, height)).mul(2.25 / Math.min(width, height))
      chain = colorSplit(vec3(lens(p, phase)), width, height)
    }
    if (motion()) phase.value += dt * .7
    chain.pixels.value = shift()
    chain.contrast.value = contrast()
    chain.render(renderer)
    demo.stats({ Passes: 3, 'HDR targets': 2, 'Shift (px)': shift() })
  })
}
