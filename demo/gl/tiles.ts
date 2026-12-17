import { glProgram } from 'slop3.js/webgl/program'
import type { DemoContext } from '../context.js'
import { context } from './context.js'
import { linear } from './resources.js'
import { shaders } from './shaders.js'

/** Reuse the two textures and prepare a binding for each sampler only once. */
export async function tiles(demo: DemoContext, size: number,
  pattern: (warm: boolean, repeats: number) => Uint8Array<ArrayBuffer>, border: boolean) {
  const programs = await shaders('texture-bindings')
  demo.signal.throwIfAborted()
  const gl = context(demo)
  const shader = glProgram(gl, programs[Number(border)])
  const basic = linear(gl), alternate = linear(gl)
  if (border) {
    gl.samplerParameteri(alternate.sampler, gl.TEXTURE_WRAP_S, gl.REPEAT)
    gl.samplerParameteri(alternate.sampler, gl.TEXTURE_WRAP_T, gl.REPEAT)
  } else {
    gl.samplerParameteri(basic.sampler, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
    gl.samplerParameteri(basic.sampler, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
  }
  const images = [false, true].map(warm => {
    const texture = gl.createTexture()
    if (!texture) throw new Error('Tile texture unavailable.')
    const image = { texture, target: gl.TEXTURE_2D }
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, size, size)
    const filters = [basic, alternate].map(filter => shader.bind([image, filter]))
    return { warm, texture, filters, repeats: 0 }
  })
  demo.onDispose(() => {
    images.forEach(image => gl.deleteTexture(image.texture))
    gl.deleteSampler(basic.sampler)
    gl.deleteSampler(alternate.sampler)
    shader.dispose()
  })
  let previous: (() => void) | undefined
  let changes = 0, hits = 0, uploads = 0
  return (warm: boolean, repeats: number, filtered: boolean) => {
    const image = images[Number(warm)]
    const bind = image.filters[Number(filtered)]
    bind()
    if (previous === bind) hits++
    else changes++
    previous = bind
    if (image.repeats !== repeats) {
      image.repeats = repeats
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, size, size, gl.RGBA, gl.UNSIGNED_BYTE, pattern(warm, repeats))
      uploads++
    }
    const { drawingBufferWidth: w, drawingBufferHeight: h } = gl
    const side = Math.round(Math.min(w, h) * .9)
    gl.viewport(Math.round((w - side) / 2), Math.round((h - side) / 2), side, side)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    demo.stats({ Uploads: uploads, 'Binding changes': changes, 'Cache hits': hits })
  }
}
