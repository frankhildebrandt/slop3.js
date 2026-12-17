import { build } from 'vite'
import { mkdir, unlink, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { compile } from '../bin/glsl.mjs'
import { compileWgsl } from './compile-wgsl.mjs'

const out = resolve('demo/.glsl')
const wgsl = resolve('demo/.wgsl')
await mkdir(out, { recursive: true })
await mkdir(wgsl, { recursive: true })

/** Load the actual TypeScript recipes and raw WGSL through Vite, outside the browser bundle. */
async function recipes() {
  const entry = 'virtual:slop3-sources'
  const result = await build({
    configFile: false, publicDir: false, logLevel: 'error', resolve: { alias: { 'slop3.js': resolve('src') } },
    plugins: [{
      name: 'slop3-sources',
      resolveId: id => id === entry ? '\0' + id : undefined,
      load: id => id === '\0' + entry ? [
        'export { imageShader } from "/examples/webgpu-texture-bindings.ts"',
        'export { tileShader } from "/examples/webgpu-render-pipelines.ts"',
        'export { studioSource } from "/site/src/showcase/studio.ts"',
        'export { waveSource } from "/site/src/showcase/backdrop.ts"',
        'export { composition } from "/demo/gpu/effects/playback.ts"',
        'export { common, fullscreenVertex } from "/demo/gpu/effects/common.ts"',
        'export { scenes } from "/demo/gpu/effects/scenes.ts"',
      ].join('\n') : undefined,
    }],
    build: { write: false, minify: false, target: 'es2022', rolldownOptions: {
      input: entry, preserveEntrySignatures: 'strict', output: { format: 'es', codeSplitting: false },
    } },
  })
  const file = resolve(out, 'sources-' + process.pid + '.mjs')
  await writeFile(file, result.output[0].code)
  try { return await import(pathToFileURL(file)) } finally { await unlink(file) }
}

async function save(id, pairs) {
  await writeFile(resolve(out, id + '.json'), JSON.stringify(pairs))
}

const { imageShader, tileShader, studioSource, waveSource, common, fullscreenVertex, scenes, composition } = await recipes()
const inputs = '@group(0) @binding(1) var atlas: texture_2d<f32>; @group(0) @binding(2) var brush: sampler;'
await save('studio', [compile(studioSource(inputs), { fragment: 'pixel' })])
await save('backdrop', [compile(waveSource, { fragment: 'pixel' })])

const entries = { vertex: 'vs', fragment: 'fs' }
const imageInputs = '@group(0) @binding(0) var albedo: texture_2d<f32>; @group(0) @binding(1) var imageSampler: sampler;'
await save('texture-bindings', [false, true].map(border => compile(imageShader(imageInputs, border), entries)))
await save('tiles', [0, 1].map(value => compile(tileShader().replace('override warm: f32;', 'const warm: f32 = ' + value + '.;'), entries)))

/** Visit the same render graph as the runtime, without allocating a device or drawing. */
let count = 6, passes = 0
for (const [id, scene] of Object.entries(scenes)) {
  const { default: program } = await scene.load()
  if (scene.language === 'glsl') {
    try {
      const translated = compileWgsl(fullscreenVertex, program)
      await writeFile(resolve(wgsl, id + '.json'), JSON.stringify(translated))
      passes += program.post ? 2 : 1
    } catch (error) {
      throw new Error(id + ': ' + error.message)
    }
    continue
  }
  const pairs = []
  await composition(program)({
    sampler() {},
    buffer() { return {} },
    texture() { return { update() {} } },
    async layer(shader, options = {}) {
      try {
        pairs.push(compile(common + shader, {
          vertex: options.mesh ? 'mesh' : 'vertex',
          offscreen: options.color !== undefined,
          levels: shader.includes('textureNumLevels(sky)') ? ['sky=7'] : [],
        }))
      } catch (error) {
        throw new Error(id + ' pass ' + pairs.length + ': ' + error.message)
      }
      return () => {}
    },
  })
  await save(id, pairs)
  count += pairs.length
}
console.log('Compiled', passes, 'WebGPU programs from the WebGL 2 compositions.')
console.log('Compiled', count, 'WebGL 2 shader pairs from the WebGPU compositions.')
