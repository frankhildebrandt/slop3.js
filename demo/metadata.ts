/** Keep catalog labels available without loading any renderer. */
export function runtimeName(requires: readonly string[]) {
  if (requires.includes('WebGL 2 context')) return 'WebGL 2'
  return requires.includes('WebGPU device') ? 'WebGPU' : 'CPU'
}

/** All WebGPU examples and the fullscreen GLSL effects offer both rendering paths. */
export function hasRendererChoice(recipe: { requires: readonly string[], exports: readonly string[] }) {
  return runtimeName(recipe.requires) === 'WebGPU' || recipe.exports.some(name => name.endsWith('Glsl'))
}

const titles: Record<string, string> = {
  'terrain/anchors': 'Terrain Anchors', 'terrain/grove': 'Grove Batches',
  'geometry/canopy': 'Canopy', 'three/trees': 'Tree Instances',
  'terrain/grass': 'Grass Patches', 'three/blades': 'Blade Geometry',
  'voxel/edits': 'Voxel Edits', 'voxel/greedy': 'Greedy Faces',
  'voxel/atlas-mesh': 'Atlas Mesh', 'render/jobs': 'Tile Jobs',
  'terrain/tiles': 'Tile Updates', 'terrain/detail': 'Detail Sphere',
  'three/regions': 'Draw Regions', 'three/coverage': 'Coverage Textures',
}

export function moduleTitle(id: string) {
  if (Object.hasOwn(titles, id)) return titles[id]
  const prefix = id === 'lighting/slots' || id.startsWith('terrain/') && id !== 'terrain/surface-map'
  const name = prefix ? id.replace('/', '-') : id.split('/').at(-1)!
  return name.split('-').map(word => word === 'of' ? word : word[0].toUpperCase() + word.slice(1)).join(' ')
}
