import { glProgram } from 'slop3.js/webgl/program'
import { shaders } from '../../../demo/gl/shaders.js'
import { linear, uniform } from '../../../demo/gl/resources.js'
import { layout, writePose, type Pose } from './pose.js'
import type { Mesh } from './mesh.js'

/** Reuse the worker's interleaved vertices and material atlas without repacking. */
export async function glStudio() {
  const [pair] = await shaders('studio')
  return (pixels: Uint8Array<ArrayBuffer>) => (canvas: HTMLCanvasElement, mesh: Mesh) => {
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true })
    if (!gl) throw new Error('WebGL 2 studio unavailable.')
    const shader = glProgram(gl, pair)
    const frame = layout.create()
    const input = uniform(gl, layout.byteLength)
    const brush = linear(gl)
    const atlas = gl.createTexture()
    const vertices = gl.createBuffer(), indices = gl.createBuffer()
    if (!vertices || !indices || !atlas) throw new Error('WebGL 2 model buffers unavailable.')
    const width = Math.sqrt(pixels.length / 12)
    gl.bindTexture(gl.TEXTURE_2D, atlas)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, width, width * 3, 0, gl.RGBA, gl.UNSIGNED_BYTE, pixels)
    const use = shader.bind([input, { target: gl.TEXTURE_2D, texture: atlas }, brush])
    gl.bindBuffer(gl.ARRAY_BUFFER, vertices)
    gl.bufferData(gl.ARRAY_BUFFER, mesh.vertices, gl.STATIC_DRAW)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW)
    for (let i = 0; i < 4; i++) {
      gl.enableVertexAttribArray(i)
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 64, i * 16)
    }
    gl.enable(gl.CULL_FACE)
    gl.enable(gl.DEPTH_TEST)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    return {
      draw(pose: Pose) {
        writePose(frame, canvas, pose)
        input.write(frame.data)
        gl.viewport(0, 0, canvas.width, canvas.height)
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
        use()
        gl.drawElements(gl.TRIANGLES, mesh.indices.length, gl.UNSIGNED_INT, 0)
      },
      dispose() {
        shader.dispose()
        input.dispose()
        gl.deleteTexture(atlas)
        gl.deleteSampler(brush.sampler)
        gl.deleteBuffer(vertices)
        gl.deleteBuffer(indices)
        if (canvas.dataset.model === 'cube' && !gl.isContextLost()) gl.getExtension('WEBGL_lose_context')?.loseContext()
      },
    }
  }
}
