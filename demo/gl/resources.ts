/** Own one dynamic uniform block for the lifetime of a program or view. */
export function uniform(gl: WebGL2RenderingContext, bytes: number) {
  const buffer = gl.createBuffer()
  if (!buffer) throw new Error('Cannot create a uniform buffer.')
  gl.bindBuffer(gl.UNIFORM_BUFFER, buffer)
  gl.bufferData(gl.UNIFORM_BUFFER, bytes, gl.DYNAMIC_DRAW)
  return {
    buffer,
    write(values: Float32Array<ArrayBuffer>) {
      gl.bindBuffer(gl.UNIFORM_BUFFER, buffer)
      gl.bufferSubData(gl.UNIFORM_BUFFER, 0, values)
    },
    dispose() { gl.deleteBuffer(buffer) },
  }
}

export function linear(gl: WebGL2RenderingContext) {
  const sampler = gl.createSampler()
  if (!sampler) throw new Error('Cannot create a texture sampler.')
  gl.samplerParameteri(sampler, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.samplerParameteri(sampler, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.samplerParameteri(sampler, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.samplerParameteri(sampler, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  return { sampler }
}
