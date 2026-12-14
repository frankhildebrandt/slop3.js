import type { TargetFormat } from '../gpu/effects/stage.js'
import { storage } from './fields.js'

export type Target = ReturnType<typeof storage> & { width: number, height: number }

/** Own attachment textures and lazily pair each with its framebuffer until the next resize. */
export class Targets {
  private readonly surfaces = new Set<Target>()
  private readonly buffers = new Map<Target, WebGLFramebuffer>()
  readonly hdr: boolean

  constructor(private readonly gl: WebGL2RenderingContext) {
    this.hdr = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))
  }

  create(width: number, height: number, format: TargetFormat) {
    const gl = this.gl
    const target = { ...storage(gl, gl.TEXTURE_2D), width, height }
    this.surfaces.add(target)
    const internal = format === 'depth32float' ? gl.DEPTH_COMPONENT32F
      : format === 'rgb10a2unorm' ? gl.RGB10_A2 : this.hdr ? gl.RGBA16F : gl.RGBA8
    gl.texStorage2D(target.target, 1, internal, width, height)
    return target
  }

  begin(color: Target | 'screen' | null, depth?: Target) {
    const gl = this.gl
    if (color === 'screen') {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
    } else {
      const target = color ?? depth!
      const buffer = this.buffers.get(target)
      if (!buffer) this.attach(target, color, depth)
      else gl.bindFramebuffer(gl.FRAMEBUFFER, buffer)
      gl.viewport(0, 0, target.width, target.height)
    }
    gl.depthMask(true)
    gl.clear((color ? gl.COLOR_BUFFER_BIT : 0) | (depth ? gl.DEPTH_BUFFER_BIT : 0))
  }

  private attach(target: Target, color: Target | null, depth?: Target) {
    const gl = this.gl
    const buffer = gl.createFramebuffer()
    if (!buffer) throw new Error('Cannot create WebGL framebuffer.')
    this.buffers.set(target, buffer)
    gl.bindFramebuffer(gl.FRAMEBUFFER, buffer)
    if (color) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, color.texture, 0)
    else {
      gl.drawBuffers([gl.NONE])
      gl.readBuffer(gl.NONE)
    }
    if (depth) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth.texture, 0)
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
      throw new Error('Unsupported WebGL render target format.')
    }
  }

  release() {
    for (const buffer of this.buffers.values()) this.gl.deleteFramebuffer(buffer)
    this.buffers.clear()
    for (const surface of this.surfaces) this.gl.deleteTexture(surface.texture)
    this.surfaces.clear()
  }
}
