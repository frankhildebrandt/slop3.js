import { DirectionalLight, HalfFloatType, HemisphereLight, OrthographicCamera, Scene, UnsignedByteType, WebGPURenderer } from 'three/webgpu'
import type { DemoContext } from '../context.js'
import { gpu } from './device.js'

/** Bind Three to the selected backend and the preview's canvas lifetime. */
export async function rendererFor(demo: DemoContext) {
  const { canvas, signal } = demo
  const driver = demo.backend === 'webgl2' ? undefined : await gpu(demo)
  const device = driver?.device, animate = demo.frame
  signal.throwIfAborted()
  const gl = driver ? null : canvas.getContext('webgl2', { antialias: true, alpha: true })
  if (!gl && !driver) throw new Error('WebGL 2 unavailable.')
  const hdr = !gl || !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))
  const renderer = new WebGPURenderer({
    canvas, antialias: true, alpha: true, outputBufferType: hdr ? HalfFloatType : UnsignedByteType,
    ...(driver ? { device, context: driver.context } : { forceWebGL: true }),
  })
  await renderer.init()
  if (signal.aborted) renderer.dispose()
  signal.throwIfAborted()
  demo.onDispose(() => {
    renderer.dispose()
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
  })
  const backend = driver ? 'isWebGPUBackend' : 'isWebGLBackend'
  if (!(backend in renderer.backend)) throw new Error('Three.js could not start the selected renderer.')
  return { canvas, renderer, device, animate, hdr }
}

/** Fit a world-space rectangle inside the canvas without changing its CSS size. */
export async function view(demo: DemoContext, width: number, height: number) {
  const { canvas, renderer, device, animate, hdr } = await rendererFor(demo)
  const scene = new Scene()
  const key = new DirectionalLight(0xffecd4, 2.55)
  key.position.set(-4, 6, 3)
  const rim = new DirectionalLight(0x9fe5ff, 1.65)
  rim.position.set(3, 1, -4)
  scene.add(key, rim, new HemisphereLight(0xd4eaff, 0xa488c0, .94))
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
  return { scene, camera, renderer, device, animate, render, key, hdr }
}
