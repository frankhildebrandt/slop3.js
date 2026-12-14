export interface GlShaders {
  vertex: string
  fragment: string
  /** Map uniform block names to slots in bind(). */
  blocks?: Record<string, number>
  /** Each name selects a texture slot and an optional sampler slot. */
  textures?: Record<string, readonly number[]>
}

export type GlBinding = { buffer: WebGLBuffer } | { texture: WebGLTexture, target: number } | { sampler: WebGLSampler }

/** Compile a WebGL 2 program and resolve the slots emitted by slop3 glsl once. The caller owns all inputs. */
export function glProgram(gl: WebGL2RenderingContext, shaders: GlShaders) {
  const program = gl.createProgram()
  if (!program) throw new Error('Cannot create a WebGL 2 program.')
  let disposed = false
  function attach(type: number, code: string) {
    const shader = gl.createShader(type)
    if (!shader) throw new Error('Cannot create a WebGL 2 shader.')
    gl.shaderSource(shader, code)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  try {
    attach(gl.VERTEX_SHADER, shaders.vertex)
    attach(gl.FRAGMENT_SHADER, shaders.fragment)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const logs = gl.getAttachedShaders(program)?.map(shader => gl.getShaderInfoLog(shader))
      throw new Error(['Cannot link WebGL 2 program.', gl.getProgramInfoLog(program), ...(logs ?? [])].filter(Boolean).join('\n'))
    }
  } catch (error) {
    gl.deleteProgram(program)
    throw error
  }
  const height = gl.getUniformLocation(program, 'slopHeight')
  const blocks = new Set<number>()
  for (const [name, slot] of Object.entries(shaders.blocks ?? {})) {
    const index = gl.getUniformBlockIndex(program, name)
    if (index === gl.INVALID_INDEX) continue
    gl.uniformBlockBinding(program, index, slot)
    blocks.add(slot)
  }
  const textures = Object.entries(shaders.textures ?? {}).flatMap(([name, slots]) => {
    const location = gl.getUniformLocation(program, name)
    return location ? [{ location, slots }] : []
  })
  if (textures.length) {
    gl.useProgram(program)
    textures.forEach(({ location }, unit) => gl.uniform1i(location, unit))
  }

  /** Prepare once per input set, then call the returned function before drawing. */
  function bind(inputs: readonly GlBinding[] = []) {
    if (disposed) throw new Error('Program disposed.')
    const uniforms = Array.from(blocks, slot => {
      const value = inputs[slot]
      if (!value || !('buffer' in value)) throw new TypeError('Missing uniform buffer at ' + slot)
      return { slot, buffer: value.buffer }
    })
    const images = textures.map(({ slots: [index, filter] }, unit) => {
      const image = inputs[index]
      if (!image || !('texture' in image)) throw new TypeError('Missing texture at ' + index)
      const sampler = inputs[filter]
      if (filter !== undefined && (!sampler || !('sampler' in sampler))) throw new TypeError('Missing sampler at ' + filter)
      return { unit, ...image, sampler: sampler && 'sampler' in sampler ? sampler.sampler : null }
    })
    return () => {
      if (disposed) throw new Error('Program disposed.')
      gl.useProgram(program)
      if (height) gl.uniform1f(height, gl.drawingBufferHeight)
      for (const { slot, buffer } of uniforms) gl.bindBufferBase(gl.UNIFORM_BUFFER, slot, buffer)
      for (const { unit, target, texture, sampler } of images) {
        gl.activeTexture(gl.TEXTURE0 + unit)
        gl.bindTexture(target, texture)
        gl.bindSampler(unit, sampler)
      }
    }
  }

  function dispose() {
    if (disposed) return
    disposed = true
    if (gl.getParameter(gl.CURRENT_PROGRAM) === program) gl.useProgram(null)
    gl.deleteProgram(program)
  }
  return { program, bind, dispose }
}
