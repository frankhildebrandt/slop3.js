import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { build } from 'vite'

const { modules } = JSON.parse(readFileSync('agents.json', 'utf8'))
const entry = 'virtual:slop3-consumer'
const webgpuThree = new Set(['three/directional-shadows', 'three/fullscreen-passes', 'three/sky-probe'])
const publicThree = new Set(['three/box-culling', 'three/geometry-views', 'three/planar-reflection', 'three/sky-harmonics',
  'three/surface-geometry', 'three/temporal-camera', 'three/shader-feature', 'three/detail-textures', 'three/morph-targets',
  'three/volume-box', 'three/ocean-plane',
  'three/column', 'three/trees', 'three/blades', 'three/regions', 'three/coverage', 'three/shadow-focus', 'three/spans', 'three/particle-instances',
  'three/reshape', 'three/bind-bounds', 'three/skin-geometry', 'three/skeleton'])

/** Bundle one public import like an application. Count only the chosen adapter, leaving its optional peer external. */
async function measure(path, symbols, excludedFunctions = []) {
  const source = `import { ${symbols.join(', ')} } from '${path}'; globalThis.probe = [${symbols.join(', ')}];`
  const result = await build({
    configFile: false, publicDir: false, logLevel: 'error',
    plugins: [{
      name: 'consumer',
      resolveId: id => id === entry ? '\0' + id : undefined,
      load: id => id === '\0' + entry ? source : undefined,
    }],
    build: {
      write: false, minify: true, target: 'es2022',
      rolldownOptions: { input: entry, external: /^three(?:\/|$)/ },
    },
  })
  const chunks = [result].flat().flatMap(r => r.output).filter(item => item.type === 'chunk')
  assert.equal(chunks.length, 1, path)
  const [chunk] = chunks
  const included = Object.keys(chunk.modules).filter(id => chunk.modules[id].renderedLength > 0)
  const files = included.filter(id => !id.startsWith('\0')).map(id => id.split('/dist/').at(-1))
  const stride = symbols.length === 1 && ['treeStride', 'grassStride'].includes(symbols[0])
  if (stride) {
    assert.match(chunk.code, symbols[0] === 'treeStride' ? /probe=\[8\]/ : /probe=\[7\]/)
    assert.deepEqual(files, [])
  } else assert.ok(files.length, 'Package must be bundled, not external')
  assert.ok(files.every(file => !file.includes('node_modules') && !file.includes('/src/')), files.join(', '))
  assert.equal(chunk.dynamicImports.length, 0)
  const subpath = path.slice('slop3.js/'.length)
  if (webgpuThree.has(subpath)) {
    assert.deepEqual(chunk.imports.toSorted(), ['three/tsl', 'three/webgpu'])
    const expected = [subpath + '.js']
    if (subpath === 'three/directional-shadows') expected.push('three/render-uniforms.js')
    assert.deepEqual(files.toSorted(), expected.sort())
  }
  if (publicThree.has(subpath)) {
    assert.deepEqual(chunk.imports, ['three'])
    assert.deepEqual(files, [subpath + '.js'])
  }
  if (subpath === 'three/particle-quads' || subpath === 'three/point-sprites') {
    assert.deepEqual(chunk.imports, ['three'])
    assert.deepEqual(files.toSorted(), [subpath + '.js', 'three/sprite-quad.js'])
  }
  if (subpath === 'three/terrain-geometry') {
    assert.deepEqual(chunk.imports, ['three'])
    assert.deepEqual(files.toSorted(), ['three/surface-geometry.js', 'three/terrain-geometry.js'])
  }
  if (subpath === 'three/section-view' || subpath === 'three/instance-storage') {
    assert.deepEqual(chunk.imports, [])
    assert.deepEqual(files, [subpath + '.js'])
  }
  if (subpath === 'three/assembly') {
    assert.deepEqual(chunk.imports.toSorted(), ['three', 'three/addons/utils/BufferGeometryUtils.js'])
    assert.deepEqual(files, [subpath + '.js'])
  }
  if (subpath === 'three/screen-pass' || subpath === 'three/temporal-value') {
    assert.deepEqual(chunk.imports.toSorted(), ['three', 'three/addons/postprocessing/Pass.js'])
    const expected = ['three/screen-pass.js']
    if (subpath === 'three/temporal-value') expected.push('three/temporal-value.js', 'webgl/auto-exposure.js')
    assert.deepEqual(files.toSorted(), expected)
  }
  if (!path.startsWith('slop3.js/three/') && !path.startsWith('slop3.js/post/')) {
    assert.deepEqual(chunk.imports, [])
    assert.ok(files.every(file => !file.startsWith('three/')))
  }
  if (subpath.startsWith('post/')) {
    const gpu = subpath.startsWith('post/webgpu-')
    const other = gpu ? /^(?:webgl\/|three\/(?!render-uniforms\.js$))/ : /^webgpu\//
    assert.ok(!files.some(file => other.test(file)), subpath + ' includes an unrelated backend')
    const support = ['post/frame-view.js', 'post/film-looks.js']
    for (const file of files) {
      if (file.startsWith('post/')) assert.ok(file === subpath + '.js' || support.includes(file), subpath + ' includes ' + file)
    }
    assert.equal(chunk.imports.includes('three/tsl'), gpu)
    assert.ok(gzipSync(chunk.code).length <= 3200, subpath + ' exceeded its compressed size budget')
  }
  if (/^(physics|input|navigation|simulation|audio)\//.test(subpath)) {
    assert.ok(gzipSync(chunk.code).length <= 2500, subpath + ' exceeded its compressed size budget')
    const helpers = ['materials/hash.js', 'animation/interpolation.js', 'navigation/course.js', 'audio/signal.js', 'audio/fft.js']
    assert.ok(files.every(file => file === subpath + '.js' || helpers.includes(file)), files.join(', '))
  }
  if (subpath === 'three/capture') {
    assert.deepEqual(chunk.imports, [])
    assert.deepEqual(files, [subpath + '.js'])
    assert.equal(chunk.code.includes('distanceToSquared'), symbols.includes('CaptureSchedule'))
    assert.equal(chunk.code.includes('Math.floor'), symbols.includes('captureSize'))
  }
  for (const name of excludedFunctions) assert.ok(!chunk.code.includes(' ' + name + '('), path + ' included ' + name)
  const bytes = Buffer.byteLength(chunk.code)
  const gzip = gzipSync(chunk.code).length
  console.log(`${path} (${symbols.join(', ')})  ${bytes} B  ${gzip} B gzip`)
  return files
}

assert.deepEqual(await measure('slop3.js/terrain/grove', ['treeStride']), [])
assert.deepEqual(await measure('slop3.js/terrain/grass', ['grassStride']), [])

const storage = ['ranges/range-pool.js', 'ranges/rebase.js']
const batches = [...storage, 'ranges/visible-ranges.js', 'webgpu/batches.js', 'webgpu/page.js', 'webgpu/pulling.js']
for (const item of modules) {
  const files = await measure(item.import, item.exports)
  if (item.import.startsWith('slop3.js/webgl/')) {
    const expected = [item.import.slice('slop3.js/'.length) + '.js']
    if (item.import === 'slop3.js/webgl/batches') expected.push(...storage)
    if (item.exports.includes('viewDepthGlsl')) expected.push('webgl/view-depth.js')
    if (item.exports.includes('tangentFrameGlsl')) expected.push('webgl/tangent-normal.js')
    if (item.exports.includes('surfaceDetailGlsl')) expected.push('tile-layout.js')
    if (item.exports.includes('swarmCellsGlsl')) expected.push('webgl/firefly-motion.js')
    if (item.exports.includes('heightfieldGlsl')) expected.push('webgl/heightfield.js')
    if (item.exports.includes('flurryShapeGlsl')) expected.push('webgl/flurry.js')
    if (item.exports.includes('cloudMarchGlsl')) expected.push('cloud-noise.js', 'webgl/cloud-density.js')
    if (item.exports.includes('skyVeilsGlsl')) expected.push('webgl/starfield.js')
    if (item.exports.includes('skyNoiseGlsl')) expected.push('webgl/sky-noise.js')
    if (item.exports.includes('lensHashGlsl')) expected.push('webgl/lens-drops.js')
    assert.deepEqual(files.toSorted(), [...new Set(expected)].sort())
    continue
  }
  const effect = item.import.slice('slop3.js/webgpu/'.length)
  if (['caustics', 'flame-smoke', 'parallax', 'sky-optics', 'sun-shafts'].includes(effect)) {
    assert.deepEqual(files, ['webgpu/' + effect + '.js'])
  }
  if (['starfield', 'sky-veils'].includes(effect)) {
    assert.deepEqual(files.sort(), ['webgpu/' + effect + '.js', 'webgpu/sky-cells.js', 'webgpu/sky-noise.js'].sort())
  }
  if (['solar-eclipse', 'sun-dogs', 'horizon-haze', 'light-volume', 'shadow-filter', 'tangent-normal',
    'color-remap', 'face-markings', 'probe-gloss', 'film-stock', 'color-balance', 'sharpen', 'film-grain',
    'lens-drops', 'lens-frost', 'radial-lens', 'solar-disc', 'water-absorption', 'water-glint', 'shore-foam',
    'refraction-window'].includes(effect)) {
    assert.deepEqual(files, ['webgpu/' + effect + '.js'])
  }
  if (effect === 'point-lights') assert.deepEqual(files.sort(), ['webgpu/identifier.js', 'webgpu/point-lights.js'])
  const path = item.import.slice('slop3.js/'.length)
  if (path.startsWith('terrain/')) {
    const expected = [path + '.js']
    if (['terrain/mesh', 'terrain/edges', 'terrain/surface-map', 'terrain/blend', 'terrain/skirts'].includes(path)) expected.push('terrain/grid.js')
    if (path === 'terrain/noise') expected.push('materials/hash.js', 'animation/interpolation.js')
    if (['terrain/relief', 'terrain/river', 'terrain/coast'].includes(path)) expected.push('animation/interpolation.js')
    if (path === 'terrain/islands') expected.push('materials/hash.js', 'terrain/noise.js', 'animation/interpolation.js',
      'terrain/submarine-shelf.js', 'terrain/island-silhouette.js')
    assert.deepEqual(files.toSorted(), expected.sort())
  }
  if (path === 'voxel/block-faces') assert.deepEqual(files.toSorted(), ['voxel/block-faces.js', 'voxel/tile-atlas.js'])
  if (path.startsWith('camera/')) {
    const expected = [path + '.js']
    if (path === 'camera/shot-track') {
      expected.push('animation/cue-track.js', 'animation/interpolation.js', 'animation/track-index.js')
    }
    assert.deepEqual(files.toSorted(), expected.sort())
  }
  if (['animation/wind-frame', 'animation/stride', 'animation/two-bone',
    'animation/cloud-decks', 'animation/drift', 'animation/sea-state', 'geometry/fire-motes', 'geometry/strip-distance',
    'render/exchange', 'render/nearest', 'render/residency', 'render/sample-window', 'lighting/emitters',
    'lighting/field-plan', 'lighting/packed-lights', 'voxel/column-window', 'voxel/submersion',
    'render/tile-order', 'render/publication', 'render/snapshots', 'render/cache', 'lighting/mesh', 'lighting/sky-cache',
    'voxel/packing', 'voxel/layers', 'voxel/skyline', 'voxel/neighborhood', 'voxel/occlusion', 'voxel/face-mask',
    'voxel/water-vertices', 'voxel/water-mesh', 'geometry/canopy', 'render/jobs', 'voxel/edits', 'voxel/greedy', 'voxel/atlas-mesh',
    'voxel/ray', 'voxel/reach', 'voxel/scatter', 'lighting/visibility', 'lighting/palette', 'lighting/columns',
    'geometry/chamfer', 'geometry/billboards', 'animation/particles', 'animation/travel',
    'geometry/clip', 'geometry/subdivide', 'geometry/silhouette', 'animation/quadruped', 'animation/rowing',
    'geometry/cavity', 'geometry/sculpt', 'geometry/drape', 'animation/drape', 'animation/blink', 'animation/slider-crank', 'voxel/coverage', 'lighting/voxel-field', 'materials/stroke-mask'].includes(path)) {
    assert.deepEqual(files, [path + '.js'])
  }
  if (path === 'lighting/budget' || path === 'lighting/clusters') {
    assert.deepEqual(files.toSorted(), [path + '.js', 'lighting/region.js'])
  }
  if (path === 'materials/tile-noise') assert.deepEqual(files.sort(), ['materials/hash.js', 'materials/tile-noise.js'])
  if (path === 'animation/buoyancy') assert.deepEqual(files.sort(), ['animation/buoyancy.js', 'webgpu/swell.js'])
  if (['aurora', 'moon'].includes(effect)) {
    assert.deepEqual(files.sort(), ['webgpu/' + effect + '.js', 'webgpu/sky-noise.js'].sort())
  }
  if (['wind-grass', 'firefly-light', 'ground-mist', 'terrain-shadows', 'aerial-perspective',
    'coast-depth', 'ocean-grid', 'terrain-blend'].includes(effect)) {
    assert.deepEqual(files.sort(), ['webgpu/' + effect + '.js', 'webgpu/field-layout.js'].sort())
  }
  if (effect === 'weather-particles') {
    assert.deepEqual(files.sort(), ['webgpu/field-layout.js', 'webgpu/weather-particles.js', 'webgpu/weather-shape.js'])
  }
  if (['emissive-tiles', 'atlas-tiles', 'surface-detail'].includes(effect)) {
    assert.deepEqual(files.sort(), ['tile-layout.js', 'webgpu/' + effect + '.js'])
  }
  if (effect === 'surface-weather') {
    assert.deepEqual(files.sort(), ['tile-layout.js', 'webgpu/field-layout.js', 'webgpu/surface-weather.js'])
  }
  if (['fire-particles', 'auto-exposure', 'heat-haze', 'depth-of-field', 'motion-blur', 'screen-reflections',
    'screen-light', 'bilateral-upsample', 'temporal-resolve', 'volumetric-light'].includes(effect)) {
    assert.deepEqual(files, ['webgpu/' + effect + '.js'])
  }
  if (effect === 'volumetric-clouds') {
    assert.deepEqual(files.sort(), ['cloud-noise.js', 'webgpu/volumetric-clouds.js'])
  }
  if (effect === 'ocean-waves') assert.deepEqual(files.sort(), ['webgpu/ocean-waves.js', 'webgpu/swell.js'])
  if (item.import === 'slop3.js/animation/spring') assert.deepEqual(files, ['animation/spring.js'])
  if (['geometry/iris', 'geometry/belt-span', 'geometry/page-curl', 'animation/tape-reels',
    'animation/wingbeat', 'animation/chassis', 'audio/beat-grid', 'audio/spectrum-track',
    'audio/level-bars', 'audio/loop-cut'].includes(path)) assert.deepEqual(files, [path + '.js'])
  if (path === 'geometry/torn-edge') assert.deepEqual(files.toSorted(), [path + '.js', 'materials/hash.js'])
  if (['animation/cue-track', 'animation/speed-track', 'animation/indexed-spin', 'animation/step-track'].includes(path)) {
    const expected = [path + '.js', 'animation/track-index.js']
    if (path === 'animation/indexed-spin') expected.push('animation/spring.js')
    if (path === 'animation/step-track') expected.push('animation/interpolation.js')
    assert.deepEqual(files.toSorted(), expected.sort())
  }
  if (path === 'animation/crt-power') assert.deepEqual(files.toSorted(), [path + '.js', 'animation/interpolation.js'])
  if (path === 'animation/paper-flight') assert.deepEqual(files.toSorted(), ['animation/interpolation.js', path + '.js'])
  if (item.import === 'slop3.js/geometry/rounded-box') assert.deepEqual(files, ['geometry/rounded-box.js'])
  if (item.import === 'slop3.js/frustum') assert.deepEqual(files, ['frustum.js'])
  if (path === 'geometry/path' || path === 'animation/stop-cycle') {
    assert.deepEqual(files.toSorted(), [path + '.js', 'period.js'])
  }
  if (path === 'geometry/offset-curve') {
    assert.deepEqual(files.toSorted(), ['geometry/offset-curve.js', 'geometry/section-frame.js'])
  }
  if (path === 'geometry/sweep' || path === 'geometry/tube') {
    assert.deepEqual(files.toSorted(), ['geometry/section-frame.js', 'geometry/sections.js', path + '.js'])
  }
  if (item.import === 'slop3.js/lighting/slots') assert.deepEqual(files, ['lighting/slots.js'])
  if (item.import === 'slop3.js/voxel/vertices') assert.deepEqual(files, ['voxel/vertices.js'])
  if (item.import === 'slop3.js/three/volume-uploads') assert.deepEqual(files, ['three/volume-uploads.js'])
  if (item.import === 'slop3.js/three/static-draws') {
    assert.deepEqual(files.sort(), ['three/static-bindings.js', 'three/static-draws.js'])
  }
  if (item.import === 'slop3.js/webgpu/render-pipelines') assert.deepEqual(files, ['webgpu/render-pipelines.js'])
  if (item.import === 'slop3.js/webgpu/batches') assert.deepEqual(files.sort(), batches)
  if (item.import === 'slop3.js/voxel/sections') {
    assert.deepEqual(files.sort(), [...batches, 'frustum.js', 'voxel/section-set.js', 'voxel/sections.js', 'voxel/vertices.js'].sort())
  }
  if (path === 'voxel/webgl-sections') {
    assert.deepEqual(files.sort(), [...storage, 'webgl/batches.js', 'frustum.js', 'voxel/section-set.js',
      'voxel/webgl-sections.js', 'voxel/vertices.js'].sort())
  }
  if (path === 'render/backend') assert.deepEqual(files, ['render/backend.js'])
  if (item.import === 'slop3.js/webgpu/uniform-block' || item.import === 'slop3.js/webgpu/texture-bindings') {
    assert.deepEqual(files.sort(), ['webgpu/identifier.js', item.import.slice('slop3.js/'.length) + '.js'])
  }
}
assert.deepEqual(await measure('slop3.js/webgpu/ocean-grid', ['swellVisibility']), ['webgpu/ocean-grid.js'])
assert.deepEqual(await measure('slop3.js/webgpu/sky-veils', ['skyVeilsWgsl']), ['webgpu/sky-veils.js'])
assert.deepEqual(await measure('slop3.js/webgpu/weather-particles', ['weatherShapeWgsl']), ['webgpu/weather-shape.js'])
assert.deepEqual(await measure('slop3.js/webgpu/atlas-tiles', ['tileTintWgsl']), ['webgpu/atlas-tiles.js'])
assert.deepEqual(await measure('slop3.js/webgpu/volumetric-clouds', ['cloudNoise']), ['cloud-noise.js'])
assert.deepEqual(await measure('slop3.js/webgpu/ocean-waves', ['swellSampler']), ['webgpu/swell.js'])
assert.deepEqual(await measure('slop3.js/webgpu/aurora', ['auroraWgsl']), ['webgpu/aurora.js'])
assert.deepEqual(await measure('slop3.js/ranges', ['RangePool']), ['ranges/range-pool.js'])
assert.deepEqual(await measure('slop3.js/geometry', ['indexedNormals']), ['geometry/indexed-normals.js'])
assert.deepEqual(await measure('slop3.js/geometry', ['positionBounds']), ['geometry/position-bounds.js'])
assert.deepEqual(await measure('slop3.js/geometry', ['boxUvs']), ['geometry/box-uvs.js'])
assert.deepEqual((await measure('slop3.js/geometry/loft', ['loft'])).sort(), ['geometry/loft.js', 'geometry/sections.js'])
assert.deepEqual((await measure('slop3.js/geometry/loft', ['loftContours'])).sort(),
  ['geometry/loft-contours.js', 'geometry/sections.js'])
assert.deepEqual((await measure('slop3.js/voxel/surfaces', ['SurfaceBuffer'])).sort(),
  ['geometry/position-bounds.js', 'voxel/surfaces.js', 'voxel/tile-atlas.js'])
assert.deepEqual((await measure('slop3.js/materials', ['layer'])).sort(), ['animation/interpolation.js', 'materials/layers.js', 'materials/patterns.js'])
assert.deepEqual((await measure('slop3.js/materials', ['bakeMaterial'])).sort(), ['materials/bake.js', 'materials/surface.js'])
assert.deepEqual((await measure('slop3.js/materials/patterns', ['addGrain'])).sort(), ['materials/grain.js', 'materials/hash.js'])
assert.deepEqual((await measure('slop3.js/materials/modifiers', ['materialChain'])).sort(),
  ['animation/interpolation.js', ...['detail-fields', 'hash', 'height-filters', 'layers', 'modifier-blend',
    'modifier-colors', 'modifier-fields', 'modifier-grid', 'modifier-uv', 'modifiers', 'patterns'].map(file => 'materials/' + file + '.js')])
assert.deepEqual((await measure('slop3.js/materials/finishes', ['clothFinish'])).sort(),
  ['animation/interpolation.js', 'materials/bake-finish.js', 'materials/bake.js', 'materials/finishes.js', 'materials/hash.js', 'materials/patterns.js', 'materials/surface.js'])
assert.deepEqual((await measure('slop3.js/materials/presets', ['marble'])).sort(),
  ['animation/interpolation.js', 'materials/hash.js', 'materials/patterns.js', 'materials/presets/preset.js', 'materials/presets/stone.js'])
assert.deepEqual((await measure('slop3.js/materials/cache', ['TextureCache'])).sort(),
  ['materials/cache-bytes.js', 'materials/cache.js'])
assert.deepEqual((await measure('slop3.js/materials/cache', ['TextureStore'])).sort(),
  ['materials/cache-bytes.js', 'materials/texture-store.js'])

for (const [path, name] of [['edges', 'edgeHeight'], ['surface-map', 'sampleSurface'], ['surface-map', 'belowSurface']]) {
  assert.deepEqual(await measure('slop3.js/terrain/' + path, [name]), ['terrain/' + path + '.js'])
}

await measure('slop3.js/three/capture', ['CaptureSchedule'])
await measure('slop3.js/three/capture', ['captureRatio'])
await measure('slop3.js/three/capture', ['captureSize'])
await measure('slop3.js/webgpu/film-stock', ['analogFilmWgsl'], ['tealOrange', 'bleachBypass', 'nordicFilm'])
await measure('slop3.js/webgpu/refraction-window', ['lensRippleWgsl'], ['waterIndex', 'airWindow', 'waterTransmission'])
await measure('slop3.js/webgpu/solar-disc', ['skyGradientWgsl'], ['solarDisc'])
assert.deepEqual(await measure('slop3.js/webgl/film-stock', ['analogFilmGlsl'],
  ['s3TealOrange', 's3BleachBypass', 's3NordicFilm']), ['webgl/film-stock.js'])
assert.deepEqual(await measure('slop3.js/webgl/lightning', ['sheetGlowGlsl'],
  ['s3Hash', 's3Bolt']), ['webgl/lightning.js'])
assert.deepEqual(await measure('slop3.js/webgl/lens-drops', ['lensHashGlsl'], ['s3Drops']), ['webgl/lens-drops.js'])

assert.deepEqual(await measure('slop3.js/webgl/ocean-waves', ['seaPhasesGlsl'], ['s3Swell']), ['webgl/ocean-waves.js'])
assert.deepEqual(await measure('slop3.js/webgl/rain-impacts', ['skyNoiseGlsl'],
  ['s3RainImpact', 's3FilmDrops', 's3WetGround', 's3WetSheen']), ['webgl/sky-noise.js'])

for (const [effect, symbol, excluded] of [
  ['contact-shadows', 'screenNoiseGlsl', 's3ContactShadow'],
  ['surface-detail', 'microDetailGlsl', 's3SurfaceDetail'],
  ['heightfield', 'heightSlopeGlsl', 's3HeightNormal'],
  ['firefly-light', 'fireflyGlowGlsl', 's3FireflyLight'],
  ['firefly-motion', 'fireflyMotionGlsl', 's3SwarmCell'],
  ['depth-of-field', 'circleOfConfusionGlsl', 's3DepthOfField'],
  ['depth-normals', 'depthNormalsGlsl', 's3NormalAt'],
  ['volumetric-light', 'volumePhaseGlsl', 's3VolumeMarch'],
]) {
  const path = 'webgl/' + effect
  assert.deepEqual(await measure('slop3.js/' + path, [symbol], [excluded, 's3DepthAt']), [path + '.js'])
}

for (const [effect, first, second, firstFn, secondFn] of [
  ['emissive-tiles', 'flowEmissionGlsl', 'flickerEmissionGlsl', 's3FlowEmission', 's3FlickerEmission'],
  ['light-volume', 'lightSampleGlsl', 'lightVolumeGlsl', 's3LightSample', 's3VolumeLight'],
  ['ocean-grid', 'oceanGridGlsl', 'swellFadeGlsl', 's3OceanGrid', 's3SwellFade'],
  ['terrain-blend', 'terrainEdgeGlsl', 'terrainBlendGlsl', 's3TerrainEdge', 's3TerrainBlend'],
  ['volumetric-clouds', 'cloudFieldGlsl', 'cloudMarchGlsl', 'float s3CloudField', 's3MarchCloud'],
  ['weather-particles', 'precipitationMotionGlsl', 'precipitationShapeGlsl', 's3Precipitation', 's3PrecipitationShape'],
  ['atlas-tiles', 'atlasTilesGlsl', 'tileTintGlsl', 's3AtlasTile', 's3TileTint'],
  ['ground-snow', 'groundSnowGlsl', 'snowExposureGlsl', 's3Snow', 's3SnowExposure'],
  ['heightfield', 'heightfieldGlsl', 'heightNormalGlsl', 's3Height', 's3HeightNormal'],
  ['tangent-normal', 'tangentFrameGlsl', 'tangentNormalGlsl', 's3TangentFrame', 's3TangentNormal'],
  ['view-depth', 'viewDepthGlsl', 'reprojectionGlsl', 's3ViewPosition', 's3PreviousUv'],
  ['motion-blur', 'shutterTravelGlsl', 'motionBlurGlsl', 's3ShutterTravel', 's3MotionBlur'],
  ['auto-exposure', 'meteringGlsl', 'adaptationGlsl', 's3Exposure', 's3Adapt'],
  ['indirect-light', 'indirectLightGlsl', 'bounceCompositeGlsl', 's3GatherLight', 's3BounceComposite'],
  ['lens-ghosts', 'flareBrightGlsl', 'lensGhostsGlsl', 's3FlareBright', 's3LensGhosts'],
  ['light-shafts', 'shaftMaskGlsl', 'lightShaftsGlsl', 's3ShaftMask', 's3LightShafts'],
  ['torch-flame', 'torchGlowGlsl', 'torchFlameGlsl', 's3TorchGlow', 's3TorchFlame'],
  ['fire-particles', 'fireColorGlsl', 'fireParticleGlsl', 's3FireColor', 's3FireParticle'],
  ['heat-haze', 'heatHazeGlsl', 'heatColumnGlsl', 's3HeatOffset', 's3HeatColumn'],
  ['shore-foam', 'shoreFoamGlsl', 'fallStreakGlsl', 's3ShoreFoam', 's3FallStreak'],
  ['water-absorption', 'waterBodyGlsl', 'waterOpacityGlsl', 's3WaterBody', 's3WaterOpacity'],
  ['water-glint', 'waterFresnelGlsl', 'waterGlintGlsl', 's3WaterFresnel', 's3SunGlint'],
  ['wet-ground', 'wetGroundGlsl', 'wetSheenGlsl', 's3WetGround', 's3WetSheen'],
  ['rain-impacts', 'rainImpactGlsl', 'filmDropsGlsl', 's3RainImpact', 's3FilmDrops'],
]) {
  const path = 'webgl/' + effect
  assert.deepEqual(await measure('slop3.js/' + path, [first], [secondFn]), [path + '.js'])
  assert.deepEqual(await measure('slop3.js/' + path, [second], [firstFn]), [path + '.js'])
}

assert.deepEqual(await measure('slop3.js/webgl/sky-veils', ['skyVeilsGlsl'], ['s3Hash', 's3Starfield']),
  ['webgl/sky-veils.js'])
assert.deepEqual(await measure('slop3.js/webgl/volumetric-clouds', ['cloudNoise'], ['s3MarchCloud']),
  ['cloud-noise.js'])
assert.deepEqual(await measure('slop3.js/webgl/weather-particles', ['flurryMotionGlsl'], ['s3FlurryTint']),
  ['webgl/flurry.js'])
