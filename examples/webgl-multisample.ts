import { GlMultisample } from 'slop3.js/webgl/multisample'
import { glProgram, type GlShaders } from 'slop3.js/webgl/program'

/** Given two compiled tile shaders, cache each palette independently of the attachment size. */
export function tiles(gl: WebGL2RenderingContext, palettes: GlShaders[]) {
  const target = new GlMultisample(gl)
  const programs = new Map<number, ReturnType<typeof glProgram>>()
  let hits = 0
  return {
    draw(warm: boolean, smooth: boolean) {
      const index = Number(warm)
      let shader = programs.get(index)
      if (shader) hits++
      else {
        shader = glProgram(gl, palettes[index])
        programs.set(index, shader)
      }
      gl.useProgram(shader.program)
      const samples = target.draw(smooth ? 4 : 1, () => {
        const { drawingBufferWidth: w, drawingBufferHeight: h } = gl
        const side = Math.round(Math.min(w, h) * .94)
        gl.viewport(Math.round((w - side) / 2), Math.round((h - side) / 2), side, side)
        gl.clear(gl.COLOR_BUFFER_BIT)
        gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, 12)
      })
      return { Programs: programs.size, 'Cache hits': hits, Samples: samples }
    },
    dispose() {
      target.dispose()
      for (const shader of programs.values()) shader.dispose()
      programs.clear()
    },
  }
}
