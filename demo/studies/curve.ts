import { ScreenPainter, screenMaterial } from 'slop3.js/three/screen-pass'
import type { IUniform, WebGLRenderer, WebGLRenderTarget } from 'three'

/** Apply one custom display transform to the original linear frame. */
export function curve(gl: WebGLRenderer, input: WebGLRenderTarget, output: WebGLRenderTarget,
  source: string, uniforms: Record<string, IUniform>) {
  const painter = new ScreenPainter()
  const shader = screenMaterial('Preview transform', /* glsl */ `
    varying vec2 vUv;
    uniform sampler2D sourceColor;
    ${source}
    void main() {
      vec3 rgb = texture2D(sourceColor, vUv).rgb;
      gl_FragColor = vec4(convertColor(rgb), 1.);
    }
  `, { sourceColor: { value: input.texture }, ...uniforms })
  return {
    render() {
      painter.draw(gl, shader, output)
      return output.texture
    },
    dispose() {
      painter.dispose()
      shader.dispose()
    },
  }
}
