import { ImageAntialiasing } from 'slop3.js/three/framebuffer-fxaa'
import type { WebGLRenderer } from 'three'

export function edgePass(renderer: WebGLRenderer) {
  const fxaa = new ImageAntialiasing()
  const canvas = renderer.domElement
  return {
    draw(enabled: boolean) {
      fxaa.resize(enabled, canvas.width, canvas.height)
      fxaa.apply(renderer)
    },
    dispose: () => fxaa.dispose(),
  }
}
