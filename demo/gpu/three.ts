import { DirectionalLight, HemisphereLight, OrthographicCamera, Scene, WebGPURenderer } from 'three/webgpu'
import type { DemoContext } from '../context.js'
import { gpu } from './device.js'

/** Fit a world-space rectangle inside the canvas without changing its CSS size. */
export async function view(demo: DemoContext, width: number, height: number) {
  const { canvas, signal } = demo
  const { context, device, animate } = await gpu(demo)
  signal.throwIfAborted()
  const renderer = new WebGPURenderer({ canvas, device, context, antialias: true, alpha: true })
  await renderer.init()
  if (signal.aborted) renderer.dispose()
  signal.throwIfAborted()
  demo.onDispose(() => renderer.dispose())
  if (!('isWebGPUBackend' in renderer.backend)) throw new Error('Three.js could not start WebGPU.')
  const scene = new Scene()
  const key = new DirectionalLight(0xfff4de, 2.3)
  key.position.set(-4, 6, 3)
  scene.add(key, new HemisphereLight(0xf2f8ff, 0xa2b9ff, 1.55))
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 20)
  camera.position.z = 10

  let w = 0, h = 0
  function render() {
    if (w !== canvas.width || h !== canvas.height) {
      w = canvas.width
      h = canvas.height
      renderer.setSize(w, h, false)
      const scale = Math.max(width / w, height / h) / 2
      camera.right = w * scale
      camera.left = -camera.right
      camera.top = h * scale
      camera.bottom = -camera.top
      camera.updateProjectionMatrix()
    }
    renderer.info.reset()
    renderer.render(scene, camera)
    return renderer.info.render
  }
  return { scene, camera, renderer, device, animate, render, key }
}
