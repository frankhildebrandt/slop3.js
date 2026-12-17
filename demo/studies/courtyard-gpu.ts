import { FullscreenPasses } from 'slop3.js/three/fullscreen-passes'
import { DepthTexture, HalfFloatType, RenderTarget, Vector2, Vector3 } from 'three/webgpu'
import type { Node, TextureNode } from 'three/webgpu'
import { mix, texture, uniform, vec3, vec4 } from 'three/tsl'
import type { DemoContext } from '../context.js'
import { rendererFor } from '../gpu/three.js'
import { courtyard } from './courtyard.js'

interface Frame {
  passes: FullscreenPasses
  color: TextureNode
  depth: TextureNode
  amount: Node<'float'>
  clock: Node<'float'>
  dt: Node<'float'>
  valid: Node<'float'>
  sun: Node<'vec2'>
  aspect: number
  art: ReturnType<typeof courtyard>
}

/** Use the scene's own depth attachment, camera and light position on a single-sample HDR target. */
export async function gradeScene(demo: DemoContext, label: string, draw: (frame: Frame) => Node<'vec3'>,
  display = false, update?: (amount: number) => void) {
  const { canvas, renderer } = await rendererFor(demo)
  demo.signal.throwIfAborted()
  const art = courtyard(renderer)
  const { camera, scene } = art
  const setting = demo.slider(label, 0, 1, .74, .01)
  const active = demo.toggle('Effect', true)
  const amount = uniform(0), clock = uniform(0), dt = uniform(0), valid = uniform(0), blend = uniform(1)
  const sun = uniform(new Vector2()), position = new Vector3()
  let passes: FullscreenPasses | undefined
  let input: RenderTarget | undefined
  demo.onDispose(() => {
    passes?.dispose()
    input?.dispose()
    art.dispose()
  })
  demo.frame((delta, time) => {
    const { width, height } = canvas, aspect = width / height
    if (!input || !passes || width !== input.width || height !== input.height) {
      passes?.dispose()
      input?.dispose()
      valid.value = 0
      renderer.setSize(width, height, false)
      const depth = new DepthTexture(width, height)
      input = new RenderTarget(width, height, { type: HalfFloatType, depthTexture: depth })
      passes = new FullscreenPasses(width, height)
      const color = texture(input.texture)
      const result = draw({ passes, color, depth: texture(depth), amount, clock, dt, valid, sun, aspect, art })
      const tone = (c: Node<'vec3'>) => c.max(0).div(c.max(0).add(.9)).pow(vec3(1 / 2.2))
      passes.pass(vec4(mix(tone(color.rgb), display ? result : tone(result), blend), 1))
    }
    clock.value = time
    dt.value = delta
    amount.value = setting()
    blend.value = Number(active())
    art.pose(aspect, time, amount.value)
    art.key.intensity = .2 + amount.value * 5
    position.copy(art.star.position).project(camera)
    sun.value.set(.5 + position.x * .5, .5 - position.y * .5)
    update?.(amount.value)
    renderer.setRenderTarget(input)
    renderer.render(scene, camera)
    renderer.setRenderTarget(null)
    passes.render(renderer)
    valid.value = 1
    demo.stats({ Pass: active() ? 'On' : 'Off', Buffer: width + ' × ' + height })
  })
}
