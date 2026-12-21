/** Keep catalog labels available without loading any renderer. */
export function runtimeName(requires: readonly string[]) {
  if (requires.includes('WebGL 2 context')) return 'WebGL 2'
  if (requires.includes('WebGPU device')) return 'WebGPU'
  if (requires.includes('Web Audio API') || requires.includes('HTMLAudioElement')) return 'Audio'
  if (requires.includes('Browser DOM') || requires.includes('Fetch API')) return 'Browser'
  return 'CPU'
}

/** All WebGPU examples and the fullscreen GLSL effects offer both rendering paths. */
export function hasRendererChoice(recipe: { requires: readonly string[], exports: readonly string[] }) {
  return runtimeName(recipe.requires) === 'WebGPU' || recipe.exports.some(name => name.endsWith('Glsl'))
}

const titles: Record<string, string> = {
  'animation/crt-power': 'CRT Power', 'webgl/crt-raster': 'CRT Raster',
  'post/hdr-repair': 'HDR Repair', 'post/webgpu-atmosphere': 'WebGPU Atmosphere',
  'geometry/drape': 'Decal Projection', 'three/canvas-sprite': 'Canvas Label',
  'render/pacing': 'Frame Pacing', 'animation/interpolation': 'Interpolation',
  'input/canvas': 'Canvas Controls', 'input/hold': 'Hold to Trigger', 'input/look': 'Camera Look',
  'audio/files': 'Audio Files', 'audio/textures': 'Sound Textures', 'audio/partials': 'Harmonic Partials',
  'audio/ambient': 'Ambient Loops', 'audio/fft': 'Fourier Transform', 'simulation/work': 'Work Queue', 'simulation/step': 'Time Step',
  'simulation/traffic': 'Network Traffic', 'simulation/balance': 'Currency Balance',
  'simulation/selection': 'Sound Variations', 'physics/cells': 'Cell Contacts', 'physics/sweep': 'Axis Sweep',
  'navigation/lines': 'Map Lines', 'post/temporal-aa': 'Temporal AA', 'three/framebuffer-fxaa': 'Framebuffer FXAA',
  'three/webgl-mirror': 'WebGL Mirror', 'three/webgpu-mirror': 'WebGPU Mirror', 'three/volume-fog': 'Volume Uniforms',
  'post/webgpu-light': 'WebGPU Light', 'post/webgpu-grading': 'WebGPU Grading', 'post/webgpu-lens': 'WebGPU Lens',
  'post/webgpu-temporal': 'WebGPU History', 'three/startup': 'WebGL Startup', 'three/torch': 'Torch Billboard',
  'animation/drift': 'Wind Drift', 'render/sample-window': 'Sample Window',
  'terrain/weather-grid': 'Weather Grid', 'three/particle-quads': 'Particle Quads',
  'animation/cloud-decks': 'Cloud Decks', 'geometry/strip-distance': 'Strip Distance',
  'render/nearest': 'Nearest Items', 'three/volume-box': 'Volume Box',
  'animation/sea-state': 'Sea State', 'voxel/submersion': 'Liquid Surface',
  'terrain/border-strips': 'Border Strips', 'three/ocean-plane': 'Ocean Plane',
  'lighting/emitters': 'Emitter Ranking', 'geometry/fire-motes': 'Fire Motes',
  'three/point-sprites': 'Point Sprites', 'lighting/packed-lights': 'Packed Lights',
  'voxel/column-window': 'Column Window', 'render/residency': 'Worker Residency',
  'render/exchange': 'Buffer Exchange', 'lighting/field-plan': 'Light Field Plan',
  'render/tile-order': 'Tile Order', 'render/publication': 'Group Publication',
  'render/snapshots': 'Worker Snapshots', 'render/cache': 'Budget Cache',
  'voxel/packing': 'Voxel Packing', 'voxel/layers': 'Visible Layers',
  'voxel/skyline': 'Skyline Priority', 'voxel/neighborhood': 'Voxel Neighborhood',
  'voxel/occlusion': 'Section Occlusion', 'voxel/face-mask': 'Face Mask',
  'voxel/block-faces': 'Block Faces', 'voxel/water-vertices': 'Water Vertices', 'voxel/water-mesh': 'Water Mesh',
  'lighting/mesh': 'Mesh Lighting', 'lighting/sky-cache': 'Sky Cache', 'terrain/mist-floor': 'Mist Floor',
  'three/column': 'Stream Column', 'three/section-view': 'Section View',
  'three/terrain-geometry': 'Terrain Geometry', 'three/instance-storage': 'Instance Storage',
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
