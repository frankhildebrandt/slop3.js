import { Vector2 } from 'three'
import type { WebGLRenderer, WebGLRenderTarget } from 'three'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'

export type BloomLevel = 'off' | 'subtle' | 'strong'

/**
 * Keep ordinary lit surfaces below the glow threshold and select bright HDR highlights.
 */
const levels = {
  subtle: { strength: .2, radius: .5, threshold: 1.8 },
  strong: { strength: .38, radius: .65, threshold: 1.5 },
} as const

/** HDR bloom composited back into the frame before tone mapping. */
export class Bloom {
  private pass?: UnrealBloomPass

  configure(level: BloomLevel, width: number, height: number) {
    if (level === 'off') {
      this.dispose()
      return
    }
    this.pass ??= new UnrealBloomPass(new Vector2(width, height), 1, 0, 0)
    Object.assign(this.pass, levels[level])
    if (this.pass.resolution.x !== width || this.pass.resolution.y !== height) {
      this.pass.resolution.set(width, height)
      this.pass.setSize(width, height)
    }
  }

  /** Add the glow onto `target` in place. */
  render(gl: WebGLRenderer, target: WebGLRenderTarget) {
    this.pass?.render(gl, target, target, 0, false)
  }

  dispose() {
    this.pass?.dispose()
    this.pass = undefined
  }
}
