import { MAX_VOLUME_STEPS } from '../webgl/volume-fog.js'
import { Color, DepthTexture, LessEqualCompare, Matrix4, Vector3 } from 'three'
import type { DirectionalLight } from 'three'

/** WebGL validates the comparison sampler even when the shader skips the shadow lookup. */
function emptyComparisonTexture() {
  const texture = new DepthTexture(1, 1)
  texture.compareFunction = LessEqualCompare
  texture.needsUpdate = true
  return texture
}

/** A bounded outdoor volume that uses the existing ground pattern and sunlight shadow map. */
export class VolumetricFog {
  private readonly emptyShadow = emptyComparisonTexture()
  readonly uniforms = {
    volumeFogSteps: { value: 0 },
    volumeFogExposure: { value: 0 },
    volumeSunStrength: { value: 0 },
    volumeSunColor: { value: new Color() },
    volumeLightDirection: { value: new Vector3(0, 1, 0) },
    volumeShadowMatrix: { value: new Matrix4() },
    volumeShadowMap: { value: this.emptyShadow },
    volumeHasShadow: { value: false },
  }

  update(steps: number, exposure: number) {
    this.uniforms.volumeFogSteps.value = Math.max(0, Math.min(MAX_VOLUME_STEPS, Math.trunc(steps)))
    this.uniforms.volumeFogExposure.value = exposure
  }

  light(sun: DirectionalLight, direction: Vector3, strength: number) {
    this.uniforms.volumeSunStrength.value = strength
    this.uniforms.volumeSunColor.value.copy(sun.color)
    this.uniforms.volumeLightDirection.value.copy(direction)
    this.uniforms.volumeShadowMatrix.value = sun.shadow.matrix
    const map = sun.castShadow ? sun.shadow.map?.depthTexture : null
    this.uniforms.volumeShadowMap.value = map ?? this.emptyShadow
    this.uniforms.volumeHasShadow.value = Boolean(map)
  }

  /** Release the fallback texture. The directional light owns its real shadow map. */
  dispose() { this.emptyShadow.dispose() }
}
