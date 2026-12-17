import { HdrRepair } from 'slop3.js/post/hdr-repair'
import type { Texture, WebGLRenderer, WebGLRenderTarget } from 'three'

export function cleanEdges(gl: WebGLRenderer, output: WebGLRenderTarget) {
  const pass = new HdrRepair()
  return {
    draw(source: Texture) {
      pass.render(gl, source, output)
      return output.texture
    },
    dispose: () => pass.dispose(),
  }
}
