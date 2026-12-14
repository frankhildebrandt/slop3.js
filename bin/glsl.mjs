import { readFileSync } from 'node:fs'
import { parseArgs } from 'node:util'
import { parseWgsl, validate, writeGlsl } from 'naga-wasm'

/** GLSL ES reads unfiltered depth via a regular sampler's red channel. */
function portable(source, levels) {
  for (const entry of levels) {
    const match = /^([A-Za-z_]\w*)=([1-9]\d*)$/.exec(entry)
    if (!match) throw new Error('Use --levels textureName=7 with a positive mip count.')
    const [, name, count] = match
    const query = new RegExp('\\btextureNumLevels\\s*\\(\\s*' + name + '\\s*\\)', 'g')
    if (!query.test(source)) throw new Error('No textureNumLevels query for ' + name)
    source = source.replace(query, count + 'u')
  }
  if (!source.includes('texture_depth_2d') || source.includes('sampler_comparison')) return source
  const depth = new Set([...source.matchAll(/(\w+)\s*:\s*texture_depth_2d\b/g)].map(([, name]) => name))
  return source.replace(/\btexture_depth_2d\b/g, 'texture_2d<f32>')
    .replace(/\btextureLoad\s*\(\s*(\w+)\s*,/g, (call, name) => depth.has(name) ? 'slopDepth(' + name + ',' : call) +
    '\nfn slopDepth(t: texture_2d<f32>, p: vec2i, lod: i32) -> f32 { return textureLoad(t, p, lod).r; }\n'
}

function slot({ group, binding }) {
  if (group !== 0) throw new Error('Use one bind group at group 0 for WebGL 2.')
  return binding
}

/** Keep intermediate textures in WGSL row order. Reverse Y only at presentation. */
function canvasStage(code, stage) {
  if (stage === 'vertex') {
    return code.replace('void main()', 'void slopVertex()') +
      '\nvoid main() { slopVertex(); gl_Position.y = -gl_Position.y; }\n'
  }
  return code.replace('precision highp float;', 'precision highp float;\nuniform highp float slopHeight;')
    .replace(/\bgl_FragCoord\b/g, 'vec4(gl_FragCoord.x, slopHeight - gl_FragCoord.y, gl_FragCoord.zw)')
    .replace(/\bdFdy\(/g, '-dFdy(')
}

/** Compile during the build. No WGSL parser or WebAssembly is needed by WebGL clients. */
export function compile(source, { vertex = 'vertex', fragment = 'fragment', offscreen = false, levels = [] } = {}) {
  const module = parseWgsl(portable(source, levels))
  let info
  const blocks = {}, textures = {}
  try {
    info = validate(module)
    function emit(stage, entryPoint) {
      const { code, reflection } = writeGlsl(module, info, { version: '300 es', stage, entryPoint })
      for (const [name, binding] of Object.entries(reflection.uniforms)) blocks[name] = slot(binding)
      for (const [name, { texture, sampler }] of Object.entries(reflection.textures)) {
        textures[name] = sampler ? [slot(texture), slot(sampler)] : [slot(texture)]
      }
      return offscreen ? code : canvasStage(code, stage)
    }
    return { vertex: emit('vertex', vertex), fragment: emit('fragment', fragment), blocks, textures }
  } finally {
    info?.free()
    module.free()
  }
}

export function convert(file, args) {
  if (!file) throw new Error('Use slop3 glsl <file.wgsl|-> [--vertex name] [--fragment name] [--offscreen] [--levels name=count].')
  const { values } = parseArgs({ args, options: {
    levels: { type: 'string', multiple: true }, vertex: { type: 'string' }, fragment: { type: 'string' }, offscreen: { type: 'boolean' },
  } })
  return compile(readFileSync(file === '-' ? 0 : file, 'utf8'), values)
}
