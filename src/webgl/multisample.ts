/** Resolve a color-only RGBA8 pass to a single-sampled WebGL 2 canvas. */
export class GlMultisample {
  private readonly supported: number[]
  private framebuffer: WebGLFramebuffer | null = null
  private color: WebGLRenderbuffer | null = null
  private width = 0
  private height = 0
  private samples = 0

  constructor(private readonly gl: WebGL2RenderingContext) {
    if (gl.getContextAttributes()?.antialias) throw new Error('Request the canvas with antialias: false.')
    const counts: Int32Array = gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA8, gl.SAMPLES)
    this.supported = Array.from(counts).sort((a, b) => b - a)
  }

  /** Run a synchronous pass and return the actual sample count. The pass sets its own viewport and clears. */
  draw(limit: number, paint: () => void) {
    if (!Number.isSafeInteger(limit) || limit < 1) throw new RangeError('Expected a positive sample count.')
    const gl = this.gl
    const samples = this.supported.find(value => value > 1 && value <= limit) ?? 1
    if (samples === 1) {
      this.dispose()
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      paint()
      return 1
    }
    const { drawingBufferWidth: w, drawingBufferHeight: h } = gl
    try {
      this.framebuffer ??= gl.createFramebuffer()
      this.color ??= gl.createRenderbuffer()
      if (!this.framebuffer || !this.color) throw new Error('Cannot allocate a multisample target.')
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.framebuffer)
      if (this.width !== w || this.height !== h || this.samples !== samples) {
        gl.bindRenderbuffer(gl.RENDERBUFFER, this.color)
        gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.RGBA8, w, h)
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, this.color)
        if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
          this.dispose()
          throw new Error('Incomplete multisample framebuffer.')
        }
        this.width = w
        this.height = h
        this.samples = samples
      }
      paint()
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null)
      gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST)
      return samples
    } finally {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    }
  }

  dispose() {
    if (this.framebuffer) this.gl.deleteFramebuffer(this.framebuffer)
    if (this.color) this.gl.deleteRenderbuffer(this.color)
    this.framebuffer = this.color = null
    this.samples = 0
  }
}
