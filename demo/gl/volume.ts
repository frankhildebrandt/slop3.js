import { crystalLight } from '../../examples/lighting-voxel-field.js'
import { cloudVolume } from '../../examples/webgpu-volumetric-clouds.js'
import type { ImageSpec } from '../gpu/effects/stage.js'
import { image, filter } from './fields.js'

/** One immutable field per scene, with identical voxel coordinates and filtering on both APIs. */
export function volumeData(kind: 'cloud' | 'light') {
  const cloud = kind === 'cloud'
  const size = cloud ? 64 : 32
  const spec: ImageSpec = { size, depth: size, format: cloud ? 'r8unorm' : 'rgba8unorm' }
  const pixels = cloud ? cloudVolume(92) : crystalLight(size, 21)
  const wrap = cloud ? 'repeat' : 'clamp-to-edge'
  const sampling: GPUSamplerDescriptor = {
    addressModeU: wrap, addressModeV: wrap, addressModeW: wrap, magFilter: 'linear', minFilter: 'linear',
  }
  return { spec, pixels, sampling }
}

export type Volume = ReturnType<typeof volumeData>

/** Reserve unit two for the field, independent of the two image history slots. */
export function bindVolume(gl: WebGL2RenderingContext, { spec, pixels, sampling }: Volume) {
  gl.activeTexture(gl.TEXTURE2)
  try {
    const field = image(gl, spec, 1)
    try {
      const { texture } = field.update(pixels)
      const { sampler } = filter(gl, sampling)
      gl.bindSampler(2, sampler)
      return () => {
        gl.deleteSampler(sampler)
        gl.deleteTexture(texture)
      }
    } catch (error) {
      gl.deleteTexture(field.view.texture)
      throw error
    }
  } finally {
    gl.activeTexture(gl.TEXTURE0)
  }
}
