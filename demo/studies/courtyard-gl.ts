import { FrameView } from 'slop3.js/post/frame-view'
import { ScreenPainter, hdrTarget, screenMaterial, textureSlot } from 'slop3.js/three/screen-pass'
import { DepthTexture, HalfFloatType, WebGLRenderer, WebGLRenderTarget } from 'three'
import type { Texture } from 'three'
import type { DemoContext } from '../context.js'
import { courtyard } from './courtyard.js'

interface Stage extends ReturnType<typeof courtyard> {
  gl: WebGLRenderer
  width: number
  height: number
  input: WebGLRenderTarget
  output: WebGLRenderTarget
  depth: DepthTexture
  view: FrameView
}

interface Filter {
  /** Keep drawing the input if the filter supplies its own bypass view. */
  bypass?: boolean
  displayColor?: boolean
  /** Samples to draw before a still or the first frame after a cut. */
  historyFrames?: number
  prepare?(amount: number, time: number, enabled: boolean): void
  /** Return null after drawing directly to the screen. */
  draw?(amount: number, time: number): Texture | null | void
  finish?(): void
  dispose(): void
}

const display = /* glsl */ `
  varying vec2 vUv;
  uniform sampler2D frame;
  uniform bool displayColor;
  void main() {
    vec3 rgb = max(texture2D(frame, vUv).rgb, vec3(0.0));
    if (displayColor) {
      gl_FragColor = vec4(rgb, 1.);
      return;
    }
    gl_FragColor = vec4(rgb / (0.9 + rgb), 1.0);
    #include <colorspace_fragment>
  }
`

/** Keep the scene, depth convention and bypass comparison identical for all WebGL passes. */
export function exhibit(demo: DemoContext, setup: (stage: Stage) => Filter, title = 'Sun travel', initial = .74) {
  const { canvas } = demo
  const context = canvas.getContext('webgl2', { alpha: false, antialias: false })
  if (!context) throw new Error('WebGL 2 unavailable.')
  if (!context.getExtension('EXT_color_buffer_float') && !context.getExtension('EXT_color_buffer_half_float')) {
    throw new Error('This pass needs a half-float render target.')
  }
  const gl = new WebGLRenderer({ canvas, context })
  const amount = demo.slider(title, 0, 1, initial, .01)
  const enabled = demo.toggle('Effect', true)
  const art = courtyard(gl)
  const { scene, camera } = art
  const view = new FrameView()
  const slot = textureSlot()
  const displayColor = { value: false }
  const material = screenMaterial('Display', display, { frame: slot, displayColor })
  const painter = new ScreenPainter()
  const input = new WebGLRenderTarget(1, 1, { type: HalfFloatType, depthTexture: new DepthTexture(1, 1) })
  const output = hdrTarget()
  let filter: Filter | undefined
  demo.onDispose(() => {
    filter?.dispose()
    art.dispose()
    input.dispose()
    output.dispose()
    material.dispose()
    painter.dispose()
    gl.dispose()
  })
  let lastActive = false
  demo.frame((dt, time) => {
    const { width, height } = canvas
    if (!filter || width !== input.width || height !== input.height) {
      filter?.dispose()
      input.setSize(width, height)
      input.depthTexture!.image.width = width
      input.depthTexture!.image.height = height
      output.setSize(width, height)
      gl.setSize(width, height, false)
      lastActive = false
      view.reset()
      filter = setup({ ...art, gl, width, height, input, output, depth: input.depthTexture!, view })
    }
    const value = amount(), active = enabled()
    const history = active && (!dt || !lastActive) ? filter.historyFrames ?? 0 : 0
    if (history) view.reset()
    lastActive = active
    for (let i = history; i >= 0; i--) {
      const t = time - i / 60
      art.pose(width / height, t, value)
      filter.prepare?.(value, t, active)
      view.update(camera, input.depthTexture!, width, height, art.sun, t)
      gl.setRenderTarget(input)
      gl.render(scene, camera)
      gl.setRenderTarget(null)
      const result = active || filter.bypass === false ? filter.draw?.(value, t) : input.texture
      if (!i && result !== null) {
        displayColor.value = active && !!filter.displayColor
        slot.value = result ?? input.texture
        painter.draw(gl, material, null)
      }
      if (active) filter.finish?.()
    }
    demo.stats({ Pass: active ? 'On' : 'Off', Buffer: width + ' × ' + height })
  })
}
