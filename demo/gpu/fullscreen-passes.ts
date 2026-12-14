import type { Node } from 'three/webgpu'
import { mix, uniform, uv, vec2, vec3 } from 'three/tsl'
import { colorSplit } from '../../examples/three-fullscreen-passes.js'
import type { DemoContext } from '../context.js'
import { view } from './three.js'

/** One node graph emits either WGSL or GLSL for the selected Three.js backend. */
function lens(p: Node<'vec2'>, phase: Node<'float'>) {
  const radius = p.length()
  const angle = p.y.atan(p.x)
  const wave = angle.mul(9).add(phase).add(radius.mul(3)).cos()
  const band = radius.sub(.52).sub(wave.mul(.19))
  const ribbon = band.abs().smoothstep(.03, .14).oneMinus()
  const rim = radius.sub(.88).abs().pow(2).mul(-300).exp()
  const edge = band.sub(.11).abs().pow(2).mul(-1700).exp()
  const iris = radius.smoothstep(.07, .09).mul(radius.smoothstep(.18, .22).oneMinus())
  const tint = mix(vec3(.08, .35, 1), vec3(1, .27, .12), angle.mul(3).sub(phase).cos().mul(.5).add(.5))
  return vec3(.015, .027, .11).add(tint.mul(ribbon.add(rim.mul(.7)))).add(vec3(.38, .87, 1).mul(edge.add(iris)))
}

/** Rebuild the node graph only when the drawing-buffer dimensions change. */
export default async function fullscreenPasses(demo: DemoContext) {
  const { renderer, animate, hdr } = await view(demo, 1, 1)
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
      chain = colorSplit(vec3(lens(p, phase)), width, height, hdr)
    }
    if (motion()) phase.value += dt * .7
    chain.pixels.value = shift()
    chain.contrast.value = contrast()
    chain.render(renderer)
    demo.stats({ Passes: 3, [hdr ? 'HDR targets' : 'RGBA8 targets']: 2, 'Shift (px)': shift() })
  })
}
