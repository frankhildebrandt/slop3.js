import { moduleTitle, runtimeName } from '../../demo/metadata.js'
import catalog from '../../agents.json' with { type: 'json' }

const examples = import.meta.glob<string>('../../examples/*.ts', { eager: true, query: '?raw', import: 'default' })
const families = [
  { slug: 'core', roots: ['animation', 'camera', 'geometry', 'frustum', 'lighting', 'ranges', 'render'], title: 'Core', detail: 'Cameras, geometry & motion' },
  { slug: 'materials', roots: ['materials'], title: 'Materials', detail: 'Procedural textures & PBR' },
  { slug: 'voxel', roots: ['voxel'], title: 'Voxel', detail: 'Surfaces & sections' },
  { slug: 'terrain', roots: ['terrain'], title: 'Terrain', detail: 'Heightfields & seamless LOD' },
  { slug: 'play', roots: ['physics', 'input', 'navigation', 'simulation'], title: 'Play', detail: 'Physics, input, routes & state' },
  { slug: 'audio', roots: ['audio'], title: 'Audio', detail: 'Waveforms, mixing & playback' },
  { slug: 'post', roots: ['post'], title: 'Post FX', detail: 'Screen passes & lens effects' },
  { slug: 'webgpu', roots: ['webgpu'], title: 'WebGPU', detail: 'Render passes & effects' },
  { slug: 'webgl', roots: ['webgl'], title: 'WebGL 2', detail: 'GLSL terrain, light & water' },
  { slug: 'three', roots: ['three'], title: 'Three.js', detail: 'Cameras, shadows & GPU passes' },
]

/** Use the public catalog and original TypeScript sources without loading demo code. */
export const modules = catalog.modules.map(recipe => {
  const id = recipe.import.slice('slop3.js/'.length)
  const group = families.find(family => family.roots.includes(id.split('/')[0]))
  const code = examples['../../' + recipe.example]
  if (!group || !code) throw new Error(`Missing website family or source for ${recipe.import}`)
  const title = moduleTitle(id)
  const runtime = runtimeName(recipe.requires)
  const search = [title, group.title, recipe.import, recipe.task, runtime, ...recipe.exports].join(' ').toLowerCase()
  return { id, title, group, recipe, runtime, search, code }
})

export type Module = (typeof modules)[number]
export const groups = families.map(family => ({
  ...family, items: modules.filter(entry => entry.group === family),
}))
export const schemaVersion = catalog.schemaVersion
