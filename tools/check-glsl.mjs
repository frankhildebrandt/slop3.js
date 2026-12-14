import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { probes, configured } from './glsl-probes.mjs'

/** Check that all public snippets coexist and compare their results without 8-bit color conversion. */
export async function checkGlsl(page) {
  const { modules } = JSON.parse(readFileSync(new URL('../agents.json', import.meta.url)))
  const libraries = []
  const examples = []
  for (const recipe of modules.filter(m => m.import.startsWith('slop3.js/webgl/') && m.exports.some(name => name.endsWith('Glsl')))) {
    const source = await import(recipe.import)
    const example = await import('../' + recipe.example)
    assert.ok(Object.keys(example).length, recipe.example)
    for (const [pass, parts] of Object.entries(example)) {
      assert.ok(Array.isArray(parts) && parts.length && parts.every(part => typeof part === 'string'), recipe.example)
      examples.push({ name: recipe.example + '#' + pass, source: parts.join('\n') })
    }
    for (const symbol of recipe.exports) if (typeof source[symbol] === 'string') libraries.push(source[symbol])
  }
  const { surfaceDetailGlsl } = await import('slop3.js/webgl/surface-detail')
  libraries.push(surfaceDetailGlsl({ columns: 1, tile: 4, gutter: 0, slots: 2 }))
  await checkSamples(page, libraries, examples, probes)
  const { viewDepthGlsl, circleOfConfusionGlsl, depthOfFieldGlsl } = await import('slop3.js/webgl/depth-of-field')
  const { volumeMarchGlsl } = await import('slop3.js/webgl/volumetric-light')
  await checkSamples(page, [`
    #define S3_DEPTH_ALPHA
    #define S3_FOCUS_LENS vec3(8., 2., .5)
    #define S3_FOCUS_SAMPLES 12
    float shutter(vec3 p) { return p.z > -14. ? .5 : 0.; }
    #define S3_VOLUME_VISIBILITY shutter
  `, viewDepthGlsl, circleOfConfusionGlsl, depthOfFieldGlsl, volumeMarchGlsl], [], configured)
  console.log('Compiled', examples.length, 'standalone GLSL source lists and verified',
    probes.length + configured.length, 'WebGL 2 probes.')
}

async function checkSamples(page, libraries, examples, tests) {
  const values = await page.evaluate(measure, {
    sources: [...new Set(libraries)].join('\n'), examples,
    expressions: tests.map(([expression]) => expression),
  })
  for (const [i, [expression, expected]] of tests.entries()) {
    for (const [slot, target] of expected.entries()) {
      const actual = values[i][slot]
      assert.ok(Number.isFinite(actual), expression)
      if (target !== null) assert.ok(Math.abs(actual - target) < .00025,
        expression + ' expected ' + expected + ', got ' + values[i])
    }
  }
}

function measure({ sources, expressions, examples }) {
  const canvas = document.createElement('canvas')
  const gl = canvas.getContext('webgl2', { antialias: false })
  if (!gl) throw new Error('This test needs WebGL 2.')
  const program = gl.createProgram()
  function compile(type, source, name = 'Combined shader') {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, '#version 300 es\n' + source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(name + ' ' + gl.getShaderInfoLog(shader))
    return shader
  }
  function add(type, source) {
    const shader = compile(type, source)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  const strip = gl.createTexture()
  const emission = gl.createTexture()
  const field = gl.createTexture()
  const depths = gl.createTexture()
  const material = gl.createTexture()
  const frame = gl.createFramebuffer()
  const target = gl.createRenderbuffer()
  try {
    for (const { name, source } of examples) {
      gl.deleteShader(compile(gl.FRAGMENT_SHADER, `
        precision highp float;
        ${source}
        out vec4 color;
        void main() { color = vec4(1.); }`, name))
    }
    add(gl.VERTEX_SHADER, `
      void main() {
        vec2 corner = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.);
        gl_Position = vec4(corner, 0., 1.);
      }`)
    add(gl.FRAGMENT_SHADER, `
      precision highp float;
      precision highp int;
      uniform int probe;
      uniform highp sampler3D field;
      uniform highp sampler2D strip;
      uniform highp sampler2D depths;
      uniform highp sampler2D material;
      uniform highp sampler2D emission;
      out uvec4 result;
      ${sources}
      vec3 sampleAt() {
        ${expressions.map((expr, i) => 'if (probe == ' + i + ') return ' + expr + ';').join('\n')}
        return vec3(0.);
      }
      void main() { result = floatBitsToUint(vec4(sampleAt(), 1.)); }`)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program))
    gl.useProgram(program)
    gl.uniform3f(gl.getUniformLocation(program, 's3FocusLens'), 5, 3, .2)
    gl.uniformMatrix4fv(gl.getUniformLocation(program, 's3ReflectionMatrix'), false,
      [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, -1, -1, 0, 0, 0, 0])
    gl.bindTexture(gl.TEXTURE_3D, field)
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texImage3D(gl.TEXTURE_3D, 0, gl.R8, 1, 1, 1, 0, gl.RED, gl.UNSIGNED_BYTE, new Uint8Array([128]))
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, strip)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 3, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE,
      new Uint8Array([255, 0, 0, 255, 255, 255, 255, 255, 0, 0, 255, 255]))
    gl.uniform1i(gl.getUniformLocation(program, 'strip'), 1)
    gl.activeTexture(gl.TEXTURE2)
    gl.bindTexture(gl.TEXTURE_2D, emission)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 1, 2, 0, gl.RGBA, gl.FLOAT,
      new Float32Array([4, 1, 0, 1, 0, 0, 0, 1]))
    gl.uniform1i(gl.getUniformLocation(program, 'emission'), 2)
    gl.activeTexture(gl.TEXTURE3)
    gl.bindTexture(gl.TEXTURE_2D, depths)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, 3, 1, 0, gl.RED, gl.FLOAT, new Float32Array([0, .5, 1]))
    gl.uniform1i(gl.getUniformLocation(program, 'depths'), 3)
    gl.activeTexture(gl.TEXTURE4)
    gl.bindTexture(gl.TEXTURE_2D, material)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
    const surface = new Float32Array(4 * 4 * 4)
    for (let i = 0; i < surface.length; i += 4) surface.set([192 / 255, 128 / 255, 64 / 255, .5], i)
    surface[3] = surface[7] = 1 / 255
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 4, 4, 0, gl.RGBA, gl.FLOAT, surface)
    gl.uniform1i(gl.getUniformLocation(program, 'material'), 4)
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame)
    gl.bindRenderbuffer(gl.RENDERBUFFER, target)
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGBA32UI, 2, 2)
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, target)
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('Missing integer target')
    gl.viewport(0, 0, 2, 2)
    const index = gl.getUniformLocation(program, 'probe')
    const bits = new Uint32Array(4)
    return expressions.map((_, i) => {
      gl.uniform1i(index, i)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      gl.readPixels(0, 0, 1, 1, gl.RGBA_INTEGER, gl.UNSIGNED_INT, bits)
      const [r, g, b, a] = new Float32Array(bits.buffer)
      if (gl.getError() || a !== 1) throw new Error('Failed to read ' + expressions[i])
      return [r, g, b]
    })
  } finally {
    gl.deleteTexture(material)
    gl.deleteTexture(depths)
    gl.deleteTexture(emission)
    gl.deleteTexture(strip)
    gl.deleteTexture(field)
    gl.deleteRenderbuffer(target)
    gl.deleteFramebuffer(frame)
    gl.deleteProgram(program)
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
}
