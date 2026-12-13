import { MeshBasicMaterial, OrthographicCamera, PerspectiveCamera, Scene } from 'three'
import type { Camera, WebGPURenderer } from 'three/webgpu'
import { expect, test, vi } from 'vitest'
import { installNativePass } from '../src/three/native-pass.js'

function setup() {
  const world = new Scene()
  const camera = new PerspectiveCamera()
  const output = new OrthographicCamera()
  const trace: string[] = []
  const context: { camera: Camera } = { camera }
  const state = { currentPass: null as GPURenderPassEncoder | null }
  const backend = {
    get: () => state,
    utils: {
      getCurrentColorFormat: () => 'rgba16float',
      getCurrentDepthStencilFormat: (): string | undefined => 'depth24plus',
      getSampleCountRenderContext: () => 4,
    },
    beginRender({ camera }: typeof context) {
      trace.push(camera === output ? 'output' : 'clear')
      state.currentPass = { draw: () => trace.push('native') } as unknown as GPURenderPassEncoder
    },
  }
  const renderer = {
    backend, opaque: true, info: { render: { drawCalls: 1, triangles: 2 } },
    render(scene: Scene, camera: Camera) {
      context.camera = camera
      backend.beginRender(context)
      if (scene.children.length) trace.push('opaque')
      context.camera = output
      backend.beginRender(context)
    },
  } as unknown as WebGPURenderer
  return { world, camera, trace, backend, renderer, context }
}

test('native draws follow the clear and precede opaque objects, including passes with no Three meshes', () => {
  const { renderer, world, camera, trace, backend } = setup()
  const draw = vi.fn()
  installNativePass(renderer, world, (pass, view) => {
    expect(pass).toEqual({ encoder: backend.get().currentPass, colorFormat: 'rgba16float', depthFormat: 'depth24plus', sampleCount: 4 })
    pass.encoder.draw(30)
    draw(view)
    return { calls: 1, triangles: 10 }
  })
  const shadow = new OrthographicCamera()
  renderer.render(world, shadow)
  world.add(new Scene())
  renderer.render(world, camera)
  expect(trace).toEqual(['clear', 'native', 'output', 'clear', 'native', 'opaque', 'output'])
  expect(draw.mock.calls.map(([view]) => view)).toEqual([shadow, camera])
  expect(renderer.info.render).toEqual({ drawCalls: 3, triangles: 22 })
})

test('other scenes, hidden worlds and material overrides leave a shared render context alone', () => {
  const { renderer, world, camera } = setup()
  const draw = vi.fn()
  installNativePass(renderer, world, draw)
  renderer.render(new Scene(), camera)
  world.visible = false
  renderer.render(world, camera)
  world.visible = true
  renderer.opaque = false
  renderer.render(world, camera)
  renderer.opaque = true
  world.overrideMaterial = new MeshBasicMaterial()
  renderer.render(world, camera)
  expect(draw).not.toHaveBeenCalled()
})

test('a missing depth attachment fails explicitly, releases the camera and allows uninstalling both hooks', () => {
  const { renderer, world, camera, backend, context } = setup()
  const draw = vi.fn()
  const { render } = renderer
  const { beginRender } = backend
  const uninstall = installNativePass(renderer, world, draw)
  backend.utils.getCurrentDepthStencilFormat = () => undefined
  expect(() => renderer.render(world, camera)).toThrow('depth attachment')
  backend.beginRender(context)
  uninstall()
  expect(renderer.render).toBe(render)
  expect(backend.beginRender).toBe(beginRender)
  expect(draw).not.toHaveBeenCalled()
})
