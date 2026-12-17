import { Color, DepthTexture, PerspectiveCamera, Vector3, WebGLRenderTarget } from 'three'
import type { Mesh, ShaderMaterial, WebGLRenderer } from 'three'
import { FrameView } from '../src/post/frame-view.js'

/** Capture the actual draw order and attachments without creating a graphics context. */
export function postFrame() {
  const input = new WebGLRenderTarget(128, 64), output = input.clone()
  const camera = new PerspectiveCamera()
  const sun = { direction: new Vector3(0, 0, -1), color: new Color(), strength: 1 }
  const view = new FrameView()
  view.update(camera, new DepthTexture(128, 64), 128, 64, sun, 1)
  const draws: { name: string, target: WebGLRenderTarget | null, material: ShaderMaterial }[] = []
  let target: WebGLRenderTarget | null = null
  const gl = {
    autoClear: true,
    setRenderTarget(next: WebGLRenderTarget | null) { target = next },
    render(mesh: Mesh) {
      const material = mesh.material as ShaderMaterial
      draws.push({ name: material.name, target, material })
    },
  } as unknown as WebGLRenderer
  return { view, input, output, camera, gl, draws, sun }
}
