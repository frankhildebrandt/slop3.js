import type { GlShaders } from 'slop3.js/webgl/program'

const pairs = import.meta.glob<GlShaders[]>('../.glsl/*.json', { import: 'default' })

/** Load the precompiled stages only on the WebGL path, one composition at a time. */
export async function shaders(id: string) {
  const load = pairs['../.glsl/' + id + '.json']
  if (!load) throw new Error('Missing WebGL shaders for ' + id + '. Run npm run shaders.')
  return load()
}
