import { WebGLRenderTarget } from 'three'
import type { DepthTexture, PerspectiveCamera, Scene, Texture, WebGLRenderer } from 'three'
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js'

export type OcclusionLevel = 'off' | 'medium' | 'high' | 'ultra'

/** Sample counts, buffer scale and world radius per level. Medium traces at half resolution. */
const levels = {
  medium: { samples: 8, scale: .5, radius: .62 },
  high: { samples: 16, scale: 1, radius: .62 },
  ultra: { samples: 32, scale: 1, radius: .9 },
} as const

/** Limit the trace to at most one sample per CSS pixel, with a quarter-resolution floor. */
export function occlusionScale(level: Exclude<OcclusionLevel, 'off'>, density: number) {
  return Math.max(.25, levels[level].scale / Math.max(1, density))
}

/** GTAO that reconstructs normals from the main depth buffer, so it needs no second scene pass. */
class DepthOnlyGtao extends GTAOPass {
  /** Allocated by the base class only for its own normal pass. */
  declare normalRenderTarget: WebGLRenderTarget | undefined

  /** Provide the normal target expected by the addon during resize and disposal. */
  override setGBuffer(depthTexture?: DepthTexture, normalTexture?: Texture) {
    this.normalRenderTarget ??= new WebGLRenderTarget(1, 1)
    super.setGBuffer(depthTexture, normalTexture)
  }
}

/** Derive ground-truth ambient occlusion from an existing perspective depth buffer. */
export class AmbientOcclusion {
  private pass?: DepthOnlyGtao
  private depth?: DepthTexture
  private level: OcclusionLevel = 'off'

  /** The denoised occlusion of the last frame, or null while the effect is off. */
  get texture(): Texture | null { return this.pass?.gtaoMap ?? null }

  configure(level: OcclusionLevel, scene: Scene, camera: PerspectiveCamera, depth: DepthTexture, width: number, height: number,
    density = 1) {
    if (level === 'off' || this.level !== level || this.depth !== depth ||
      (this.pass && (this.pass.scene !== scene || this.pass.camera !== camera))) this.dispose()
    this.level = level
    if (level === 'off') return
    const { samples, radius } = levels[level]
    const scale = occlusionScale(level, density)
    const w = Math.max(1, Math.round(width * scale)), h = Math.max(1, Math.round(height * scale))
    if (!this.pass) {
      this.depth = depth
      this.pass = new DepthOnlyGtao(scene, camera, w, h, { depthTexture: depth })
      this.pass.updateGtaoMaterial({ radius, distanceExponent: 1.6, thickness: 1.4, scale: 1, samples })
      this.pass.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 12 })
      this.pass.output = GTAOPass.OUTPUT.Off
    }
    if (this.pass.width !== w || this.pass.height !== h) this.pass.setSize(w, h)
  }

  /** Trace and denoise the occlusion. Apply it when shading the color buffer. */
  render(gl: WebGLRenderer, input: WebGLRenderTarget) {
    this.pass?.render(gl, input, input, 0, false)
  }

  dispose() {
    this.pass?.dispose()
    this.pass = undefined
    this.depth = undefined
  }
}
