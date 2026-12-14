import type { ImageSpec, Pixels } from '../gpu/effects/stage.js'
import { linear } from './resources.js'

/** Use explicit sampling state. A textureLoad without a sampler must stay nearest and non-comparing. */
export function filter(gl: WebGL2RenderingContext, options: GPUSamplerDescriptor) {
  const { sampler } = linear(gl)
  const wrap = (v?: GPUAddressMode) => v === 'repeat' ? gl.REPEAT : gl.CLAMP_TO_EDGE
  gl.samplerParameteri(sampler, gl.TEXTURE_WRAP_S, wrap(options.addressModeU))
  gl.samplerParameteri(sampler, gl.TEXTURE_WRAP_T, wrap(options.addressModeV))
  gl.samplerParameteri(sampler, gl.TEXTURE_WRAP_R, wrap(options.addressModeW))
  if (options.mipmapFilter === 'linear') gl.samplerParameteri(sampler, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  if (options.compare) {
    gl.samplerParameteri(sampler, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE)
    gl.samplerParameteri(sampler, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL)
  }
  return { sampler }
}

export function storage(gl: WebGL2RenderingContext, target: number) {
  const texture = gl.createTexture()
  if (!texture) throw new Error('Cannot allocate a WebGL texture.')
  gl.bindTexture(target, texture)
  gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
  gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
  return { texture, target }
}

/** Upload the same packed image, volume or probe mip chain as the WebGPU path. */
export function image(gl: WebGL2RenderingContext, { size, format, depth = 1, cube }: ImageSpec, levels: number) {
  const target = cube ? gl.TEXTURE_CUBE_MAP : depth > 1 ? gl.TEXTURE_3D : gl.TEXTURE_2D
  const view = storage(gl, target)
  const internal = format === 'rgba32float' ? gl.RGBA32F : format === 'r8unorm' ? gl.R8 : gl.RGBA8
  const layout = format === 'r8unorm' ? gl.RED : gl.RGBA
  const type = format === 'rgba32float' ? gl.FLOAT : gl.UNSIGNED_BYTE
  if (depth > 1) gl.texStorage3D(target, levels, internal, size, size, depth)
  else gl.texStorage2D(target, levels, internal, size, size)
  return {
    view,
    update(pixels: Pixels, level = 0) {
      const side = size >> level
      gl.bindTexture(target, view.texture)
      if (cube) {
        const stride = side * side * 4
        for (let face = 0; face < 6; face++) {
          gl.texSubImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X + face, level, 0, 0,
            side, side, layout, type, pixels, face * stride)
        }
      } else if (depth > 1) {
        gl.texSubImage3D(target, level, 0, 0, 0, side, side, depth, layout, type, pixels)
      } else gl.texSubImage2D(target, level, 0, 0, side, side, layout, type, pixels)
      return view
    },
  }
}
