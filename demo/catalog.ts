import { moduleTitle, runtimeName } from './metadata.js'
import type { Demo } from './context.js'
import type { Icon } from './icons.js'
import catalog from '../agents.json' with { type: 'json' }

export interface Entry {
  id: string
  group: 'Core' | 'Materials' | 'Voxel' | 'Terrain' | 'WebGPU' | 'WebGL 2' | 'Three.js'
  title: string
  controlsTitle?: string
  icon: Icon
  description: string
  load(): Promise<{ default: Demo }>
}

export function recipe({ id }: Pick<Entry, 'id'>) {
  return catalog.modules.find(entry => entry.import === 'slop3.js/' + id)!
}

export function runtime(entry: Entry) {
  return runtimeName(recipe(entry).requires)
}

function webgl(slug: string, icon: Icon, scene: string): Entry {
  const id = 'webgl/' + slug
  return {
    id, group: 'WebGL 2', title: moduleTitle(id), icon, description: recipe({ id }).task,
    load: () => import('./gpu/effects/demo.js').then(m => m.effect(scene, id)),
  }
}

function study(id: string, group: Entry['group'], icon: Icon, load: Entry['load']): Entry {
  return { id, group, icon, title: moduleTitle(id), description: recipe({ id }).task, load }
}

export const demos: Entry[] = [
  study('animation/drift', 'Core', 'waves', () => import('./studies/animation-drift.js')),
  study('render/sample-window', 'Core', 'reuse', () => import('./studies/render-sample-window.js')),
  study('terrain/weather-grid', 'Terrain', 'cells', () => import('./studies/terrain-weather-grid.js')),
  study('three/particle-quads', 'Three.js', 'vertices', () => import('./studies/three-particle-quads.js')),
  study('animation/cloud-decks', 'Core', 'clouds', () => import('./studies/animation-cloud-decks.js')),
  study('geometry/strip-distance', 'Core', 'frustum', () => import('./studies/geometry-strip-distance.js')),
  study('render/nearest', 'Core', 'slots', () => import('./studies/render-nearest.js')),
  study('three/volume-box', 'Three.js', 'volume', () => import('./studies/three-volume-box.js')),
  study('animation/sea-state', 'Core', 'waves', () => import('./studies/animation-sea-state.js')),
  study('voxel/submersion', 'Voxel', 'caustics', () => import('./studies/voxel-submersion.js')),
  study('terrain/border-strips', 'Terrain', 'sections', () => import('./studies/terrain-border-strips.js')),
  study('three/ocean-plane', 'Three.js', 'surfaces', () => import('./studies/three-ocean-plane.js')),
  study('lighting/emitters', 'Core', 'flame', () => import('./studies/lighting-emitters.js')),
  study('geometry/fire-motes', 'Core', 'flame', () => import('./studies/geometry-fire-motes.js')),
  study('three/point-sprites', 'Three.js', 'stars', () => import('./studies/three-point-sprites.js')),
  study('lighting/packed-lights', 'Core', 'levels', () => import('./studies/lighting-packed-lights.js')),
  study('voxel/column-window', 'Voxel', 'boxes', () => import('./studies/voxel-column-window.js')),
  study('render/residency', 'Core', 'uploads', () => import('./studies/render-residency.js')),
  study('render/exchange', 'Core', 'reuse', () => import('./studies/render-exchange.js')),
  study('lighting/field-plan', 'Core', 'volume', () => import('./studies/lighting-field-plan.js')),
  study('render/tile-order', 'Core', 'pipelines', () => import('./studies/render-tile-order.js')),
  study('render/publication', 'Core', 'batches', () => import('./studies/render-publication.js')),
  study('render/snapshots', 'Core', 'uploads', () => import('./studies/render-snapshots.js')),
  study('render/cache', 'Core', 'reuse', () => import('./studies/render-cache.js')),
  study('voxel/packing', 'Voxel', 'volume', () => import('./studies/voxel-packing.js')),
  study('voxel/layers', 'Voxel', 'layers', () => import('./studies/voxel-layers.js')),
  study('voxel/skyline', 'Voxel', 'levels', () => import('./studies/voxel-skyline.js')),
  study('voxel/neighborhood', 'Voxel', 'nodes', () => import('./studies/voxel-neighborhood.js')),
  study('voxel/occlusion', 'Voxel', 'hidden', () => import('./studies/voxel-occlusion.js')),
  study('voxel/face-mask', 'Voxel', 'cells', () => import('./studies/voxel-face-mask.js')),
  study('voxel/block-faces', 'Voxel', 'surfaces', () => import('./studies/voxel-block-faces.js')),
  study('voxel/water-vertices', 'Voxel', 'waves', () => import('./studies/voxel-water-vertices.js')),
  study('voxel/water-mesh', 'Voxel', 'ramp', () => import('./studies/voxel-water-mesh.js')),
  study('lighting/mesh', 'Core', 'shadow', () => import('./studies/lighting-mesh.js')),
  study('lighting/sky-cache', 'Core', 'sky', () => import('./studies/lighting-sky-cache.js')),
  study('terrain/mist-floor', 'Terrain', 'clouds', () => import('./studies/terrain-mist-floor.js')),
  study('three/column', 'Three.js', 'sections', () => import('./studies/three-column.js')),
  study('three/section-view', 'Three.js', 'eye', () => import('./studies/three-section-view.js')),
  study('three/terrain-geometry', 'Three.js', 'geometry', () => import('./studies/three-terrain-geometry.js')),
  study('three/instance-storage', 'Three.js', 'matrix', () => import('./gpu/effects/demo.js').then(m => m.effect('prism', 'three/instance-storage'))),
  {
    id: 'render/backend', group: 'Core', title: 'Backend', icon: 'pipelines',
    description: 'Simulate adapter availability and device loss. Trace the selected route to the screen.',
    load: () => import('./core/backend.js'),
  },
  {
    id: 'render/jobs', group: 'Core', title: moduleTitle('render/jobs'), icon: 'pipelines',
    description: 'Move a camera over queued tiles, change the work interval and inspect the order of completed jobs.',
    load: () => import('./core/jobs.js'),
  },
  {
    id: 'animation/travel', group: 'Core', title: 'Travel', icon: 'ramp',
    description: 'Slide a courier along a track and compare the distance curve with its speed profile.',
    load: () => import('./core/travel.js'),
  },
  {
    id: 'animation/stop-cycle', group: 'Core', title: 'Stop Cycle', icon: 'reuse',
    description: 'Move the service clock through three stops. Watch each waiting interval change as you edit the timetable.',
    load: () => import('./core/stop-cycle.js'),
  },
  {
    id: 'animation/particles', group: 'Core', title: 'Particles', icon: 'flame',
    description: 'Scrub the trajectory of a fountain of sparks. Adjust gravity and the number of particles in flight.',
    load: () => import('./core/particles.js'),
  },
  {
    id: 'animation/quadruped', group: 'Core', title: 'Quadruped', icon: 'steps',
    description: 'Scrub a stride and see the four legs change from staggered walk to diagonal trot and canter.',
    load: () => import('./core/quadruped.js'),
  },
  {
    id: 'animation/rowing', group: 'Core', title: 'Rowing', icon: 'waves',
    description: 'Follow a pair of blades through the water and trace the closed path of each tip.',
    load: () => import('./core/rowing.js'),
  },
  {
    id: 'animation/drape', group: 'Core', title: 'Drape', icon: 'waves',
    description: 'Swing a pinned panel, change the wind and watch its hem rebound after a stop.',
    load: () => import('./core/drape.js'),
  },
  {
    id: 'animation/spring', group: 'Core', title: 'Spring', icon: 'spring',
    description: 'Tune a spring as its target moves. Compare the measured position with the dashed target line.',
    load: () => import('./core/spring.js'),
  },
  {
    id: 'frustum', group: 'Core', title: 'Frustum Culling', icon: 'frustum',
    description: 'See which boxes intersect the camera’s view as it sweeps across the scene.',
    load: () => import('./core/frustum.js'),
  },
  {
    id: 'geometry', group: 'Core', title: 'Geometry', icon: 'geometry',
    description: 'Inspect vertex normals, bounds and a checkerboard projected with box UVs.',
    load: () => import('./core/geometry.js'),
  },
  {
    id: 'geometry/loft', group: 'Core', title: 'Loft', icon: 'loft',
    description: 'Reshape a vase and compare open elliptical rings with closed, rounded-square contours.',
    load: () => import('./core/loft.js'),
  },
  {
    id: 'geometry/path', group: 'Core', title: 'Path', icon: 'nodes',
    description: 'Space markers by distance along an angular trail. Move the bend and follow the locator across segments.',
    load: () => import('./core/path.js'),
  },
  {
    id: 'geometry/offset-curve', group: 'Core', title: 'Offset Curve', icon: 'sweep',
    description: 'Change the gauge and climb of a bank of parallel rails. Cross ties stay level on the slope.',
    load: () => import('./core/offset-curve.js'),
  },
  {
    id: 'geometry/chamfer', group: 'Core', title: 'Chamfer', icon: 'rounded',
    description: 'Turn a cut gemstone in the light and vary the bevel and the width of its base.',
    load: () => import('./core/chamfer.js'),
  },
  {
    id: 'geometry/billboards', group: 'Core', title: 'Billboards', icon: 'stars',
    description: 'Inspect a rising column of sprites and reveal the two triangles and phase shared by each puff.',
    load: () => import('./core/billboards.js'),
  },
  {
    id: 'geometry/clip', group: 'Core', title: 'Clip', icon: 'sections',
    description: 'Cut a rotating aperture through a tiled window and inspect the interpolated rim.',
    load: () => import('./core/clip.js'),
  },
  {
    id: 'geometry/subdivide', group: 'Core', title: 'Subdivide', icon: 'vertices',
    description: 'Bend a triangular sail and compare its tessellation as the allowed span changes.',
    load: () => import('./core/subdivide.js'),
  },
  {
    id: 'geometry/silhouette', group: 'Core', title: 'Silhouette', icon: 'loft',
    description: 'Wrap measured contours around a cloud of points. Test sparse samples and adjust the clearance.',
    load: () => import('./core/silhouette.js'),
  },
  {
    id: 'geometry/tube', group: 'Core', title: 'Tube', icon: 'sweep',
    description: 'Unwrap a striped tube and follow the UV seam through a bend.',
    load: () => import('./core/tube.js'),
  },
  {
    id: 'geometry/cavity', group: 'Core', title: 'Cavity', icon: 'relief',
    description: 'Inspect signed curvature on a fluted relief. Change the number of smoothing passes.',
    load: () => import('./core/cavity.js'),
  },
  {
    id: 'geometry/sculpt', group: 'Core', title: 'Sculpt', icon: 'loft',
    description: 'Turn a colored gemstone, blend swatches and compare the flat and smooth faces.',
    load: () => import('./core/sculpt.js'),
  },
  {
    id: 'geometry/rounded-box', group: 'Core', title: 'Rounded Box', icon: 'rounded',
    description: 'Adjust the bevel radius and inspect the triangles that round each edge of the box.',
    load: () => import('./core/rounded-box.js'),
  },
  {
    id: 'geometry/sweep', group: 'Core', title: 'Sweep', icon: 'sweep',
    description: 'Compare a capped helix with a continuous trefoil knot and inspect the cross-sections in wireframe.',
    load: () => import('./core/sweep.js'),
  },
  {
    id: 'geometry/canopy', group: 'Core', title: moduleTitle('geometry/canopy'), icon: 'loft',
    description: 'Shape a conifer from stacked bands and switch between square and octagonal branches.',
    load: () => import('./core/canopy.js'),
  },
  {
    id: 'lighting/slots', group: 'Core', title: 'Light Slots', icon: 'slots',
    description: 'Watch nearby lights fade in and out as a moving point changes which lights are closest.',
    load: () => import('./core/slots.js'),
  },
  {
    id: 'lighting/visibility', group: 'Core', title: 'Light Visibility', icon: 'optics',
    description: 'Probe the open cells beside a hidden lamp. Adjust its reach and the shared test budget.',
    load: () => import('./core/visibility.js'),
  },
  {
    id: 'lighting/budget', group: 'Core', title: 'Light Budget', icon: 'slots',
    description: 'Share a fixed number of lights across city blocks. Compare the result with strict nearest-first selection.',
    load: () => import('./core/budget.js'),
  },
  {
    id: 'lighting/clusters', group: 'Core', title: 'Light Clusters', icon: 'layers',
    description: 'Combine a dense hillside of lamps. Each ring marks a representative and grows with its cluster.',
    load: () => import('./core/clusters.js'),
  },
  {
    id: 'lighting/palette', group: 'Core', title: 'Light Palette', icon: 'flame',
    description: 'Tune the falloff of a row of glowing glass panels and inspect the levels stored in the light field.',
    load: () => import('./core/palette.js'),
  },
  {
    id: 'lighting/columns', group: 'Core', title: 'Light Columns', icon: 'sections',
    description: 'Shift the light source across chunk boundaries. Watch the update region grow as its range increases.',
    load: () => import('./core/columns.js'),
  },
  {
    id: 'ranges', group: 'Core', title: 'Range Pool', icon: 'ranges',
    description: 'Release spans of memory and see where the next allocation fits.',
    load: () => import('./core/ranges.js'),
  },
  {
    id: 'materials', group: 'Materials', title: 'Material Baker', icon: 'layers',
    description: 'Explore the color, normal, surface response and glow of glazed mosaic tiles.',
    load: () => import('./materials/index.js'),
  },
  {
    id: 'materials/patterns', group: 'Materials', title: 'Patterns', icon: 'cells',
    description: 'Compare periodic noise, cellular masks and warped coordinates.',
    load: () => import('./materials/patterns.js'),
  },
  {
    id: 'materials/modifiers', group: 'Materials', title: 'Texture Studio', icon: 'nodes', controlsTitle: 'Modifier stack',
    description: 'Stack modifiers from top to bottom to build a procedural texture.',
    load: () => import('./materials/modifiers/index.js'),
  },
  {
    id: 'materials/presets', group: 'Materials', title: 'Material Library', icon: 'swatches',
    description: 'Select a seamless material and tune its seed, scale and lighting.',
    load: () => import('./materials/presets.js'),
  },
  {
    id: 'materials/cache', group: 'Materials', title: 'Texture Cache', icon: 'reuse',
    description: 'Replay requests and inspect which finished images fit the memory budget.',
    load: () => import('./materials/cache.js'),
  },
  {
    id: 'terrain/mesh', group: 'Terrain', title: moduleTitle('terrain/mesh'), icon: 'relief',
    description: 'Change the relief threshold to refine steep faces and inspect the joins between draw regions.',
    load: () => import('./terrain/mesh.js'),
  },
  {
    id: 'terrain/edges', group: 'Terrain', title: moduleTitle('terrain/edges'), icon: 'sections',
    description: 'Move the survey marker across a missing sample. The line follows the triangles the camera actually sees.',
    load: () => import('./terrain/edges.js'),
  },
  {
    id: 'terrain/surface-map', group: 'Terrain', title: moduleTitle('terrain/surface-map'), icon: 'layers',
    description: 'Compare the sampled color and height at different spacings. Raise the water to test the submerged area.',
    load: () => import('./terrain/surface-map.js'),
  },
  {
    id: 'terrain/ring', group: 'Terrain', title: moduleTitle('terrain/ring'), icon: 'cells',
    description: 'Move the loaded area across a grid and find the uncovered cells that need an edge or a corner.',
    load: () => import('./terrain/ring.js'),
  },
  {
    id: 'terrain/blend', group: 'Terrain', title: moduleTitle('terrain/blend'), icon: 'geometry',
    description: 'See how a corner or an entire resident side pulls the height toward the detailed grid.',
    load: () => import('./terrain/blend.js'),
  },
  {
    id: 'terrain/skirts', group: 'Terrain', title: moduleTitle('terrain/skirts'), icon: 'sections',
    description: 'Adjust a ledge over a staircase. The side walls close gaps while edited cells stay open.',
    load: () => import('./terrain/skirts.js'),
  },
  {
    id: 'terrain/tiles', group: 'Terrain', title: moduleTitle('terrain/tiles'), icon: 'pipelines',
    description: 'Spend a limited number of operations per frame. Watch updates gather into tiles before they appear.',
    load: () => import('./terrain/tiles.js'),
  },
  {
    id: 'terrain/detail', group: 'Terrain', title: moduleTitle('terrain/detail'), icon: 'optics',
    description: 'Move the eye and change its radius. Dark cells stay distant and amber cells touch the sphere.',
    load: () => import('./terrain/detail.js'),
  },
  {
    id: 'terrain/anchors', group: 'Terrain', title: moduleTitle('terrain/anchors'), icon: 'cells',
    description: 'Change grid spacing and slope preference to see which real trees survive thinning.',
    load: () => import('./terrain/anchors.js'),
  },
  {
    id: 'terrain/grove', group: 'Terrain', title: moduleTitle('terrain/grove'), icon: 'batches',
    description: 'Divide the forest into draw regions and compare the number of batches for each tree species.',
    load: () => import('./terrain/grove.js'),
  },
  {
    id: 'terrain/grass', group: 'Terrain', title: moduleTitle('terrain/grass'), icon: 'wave',
    description: 'Grow paired blades from shared roots and vary the height and density of a meadow.',
    load: () => import('./terrain/grass.js'),
  },
  {
    id: 'voxel/surfaces', group: 'Voxel', title: 'Voxel Surfaces', icon: 'surfaces',
    description: 'Build a voxel landscape from indexed faces and remove hidden surfaces.',
    load: () => import('./voxel/surfaces.js'),
  },
  {
    id: 'voxel/vertices', group: 'Voxel', title: 'Voxel Vertices', icon: 'vertices',
    description: 'Inspect how position, origin, UVs, normal and color fit into a 32-byte vertex.',
    load: () => import('./voxel/vertices.js'),
  },
  {
    id: 'voxel/sections', group: 'Voxel', title: 'Voxel Sections', icon: 'sections',
    description: 'Color the island by section, then zoom and pan to see how many triangles the camera skips.',
    load: () => import('./voxel/sections.js'),
  },
  {
    id: 'webgl/batches', group: 'WebGL 2', title: 'Mesh Batches', icon: 'layers',
    description: 'Batch indexed WebGL 2 meshes and reuse immutable buffers when visibility changes.',
    load: () => import('./gpu/webgpu.js'),
  },
  {
    id: 'voxel/webgl-sections', group: 'Voxel', title: 'WebGL Sections', icon: 'sections',
    description: 'Cull and draw packed voxel sections in WebGL 2 with the same projection as WebGPU.',
    load: () => import('./voxel/sections.js'),
  },
  {
    id: 'webgl/multisample', group: 'WebGL 2', title: 'Multisample', icon: 'pipelines',
    description: 'Resolve a multisampled WebGL 2 color pass to the canvas and reuse the attachment across frames.',
    load: () => import('./gpu/render-pipelines.js'),
  },
  {
    id: 'webgl/program', group: 'WebGL 2', title: 'Program', icon: 'pipelines',
    description: 'Change the phase and pitch of a procedural interference pattern with a shared uniform block.',
    load: () => import('./gl/program.js'),
  },
  {
    id: 'webgpu/batches', group: 'WebGPU', title: 'Mesh Batches', icon: 'layers',
    description: 'Draw visible meshes together with WebGPU vertex pulling.',
    load: () => import('./gpu/webgpu.js'),
  },
  {
    id: 'webgpu/uniform-block', group: 'WebGPU', title: 'Uniform Block', icon: 'matrix',
    description: 'Adjust the transform or tint to highlight the values that changed in the uniform buffer.',
    load: () => import('./gpu/uniform-block.js'),
  },
  {
    id: 'webgpu/texture-bindings', group: 'WebGPU', title: 'Texture Bindings', icon: 'texture',
    description: 'Change the pattern, swap textures or switch filters to see when WebGPU needs a new bind group.',
    load: () => import('./gpu/texture-bindings.js'),
  },
  {
    id: 'webgpu/render-pipelines', group: 'WebGPU', title: 'Render Pipelines', icon: 'pipelines',
    description: 'Switch palettes and sample counts to see which combinations reuse a WebGPU pipeline.',
    load: () => import('./gpu/render-pipelines.js'),
  },
  {
    id: 'webgpu/aurora', group: 'WebGPU', title: 'Aurora', icon: 'aurora',
    description: 'Change the polar lights from jade to violet over a mountain lake.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('polar', 'aurora')),
  },
  {
    id: 'webgpu/caustics', group: 'WebGPU', title: 'Caustics', icon: 'caustics',
    description: 'Sweep sunlight across the submerged arcade and the tiled floor.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('ruins', 'caustics')),
  },
  {
    id: 'webgpu/flame-smoke', group: 'WebGPU', title: 'Flame & Smoke', icon: 'flame',
    description: 'Stoke a brazier and watch the smoke and sparks above it.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('forge', 'flame-smoke')),
  },
  {
    id: 'webgpu/moon', group: 'WebGPU', title: 'Moon', icon: 'moon',
    description: 'Move the terminator across the lunar surface and its reflection.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('polar', 'moon')),
  },
  {
    id: 'webgpu/ocean-waves', group: 'WebGPU', title: 'Ocean Waves', icon: 'waves',
    description: 'Raise the swell and compare surface normals, foam and reflected sunlight.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('ocean', 'ocean-waves')),
  },
  {
    id: 'webgpu/parallax', group: 'WebGPU', title: 'Parallax', icon: 'relief',
    description: 'Compare a flat mosaic to the same stones with height-mapped seams.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('forge', 'parallax')),
  },
  {
    id: 'webgpu/sky-optics', group: 'WebGPU', title: 'Sky Optics', icon: 'optics',
    description: 'Turn from a ring around the sun to a double rainbow across the water.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('ocean', 'sky-optics')),
  },
  {
    id: 'webgpu/starfield', group: 'WebGPU', title: 'Starfield', icon: 'stars',
    description: 'Bring the Milky Way and shooting stars into view over the ridgeline.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('polar', 'starfield')),
  },
  {
    id: 'webgpu/sun-shafts', group: 'WebGPU', title: 'Sun Shafts', icon: 'sun',
    description: 'Scatter the setting sun through gaps in the cloud bank.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('ocean', 'sun-shafts')),
  },
  {
    id: 'webgpu/volumetric-clouds', group: 'WebGPU', title: 'Volumetric Clouds', icon: 'clouds',
    description: 'Build up a cloud deck and watch the light change on the water.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('ocean', 'volumetric-clouds')),
  },
  {
    id: 'webgpu/wind-grass', group: 'WebGPU', title: 'Wind Grass', icon: 'wave',
    description: 'Bend grass in gusts and flatten blades under snow.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('meadow', 'wind-grass')),
  },
  {
    id: 'webgpu/firefly-light', group: 'WebGPU', title: 'Firefly Light', icon: 'stars',
    description: 'Light nearby surfaces with pulses from a sparse firefly habitat.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('meadow', 'firefly-light')),
  },
  {
    id: 'webgpu/weather-particles', group: 'WebGPU', title: 'Weather Particles', icon: 'vertices',
    description: 'Wrap seeded rain, snow, petals and fireflies around a moving camera.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('meadow', 'weather-particles')),
  },
  {
    id: 'webgpu/ground-mist', group: 'WebGPU', title: 'Ground Mist', icon: 'clouds',
    description: 'March a low fog bank over a height field with optional shadowed sunlight.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('meadow', 'ground-mist')),
  },
  {
    id: 'webgpu/terrain-shadows', group: 'WebGPU', title: 'Terrain Shadows', icon: 'shadow',
    description: 'Trace the horizon of a packed height field to cast long terrain shadows.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('caldera', 'terrain-shadows')),
  },
  {
    id: 'webgpu/aerial-perspective', group: 'WebGPU', title: 'Aerial Perspective', icon: 'sky',
    description: 'Fade distant terrain through altitude fog and moving rain curtains.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('caldera', 'aerial-perspective')),
  },
  {
    id: 'webgpu/emissive-tiles', group: 'WebGPU', title: 'Emissive Tiles', icon: 'flame',
    description: 'Animate flowing and flickering emission on two selected atlas tiles.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('caldera', 'emissive-tiles')),
  },
  {
    id: 'webgpu/fire-particles', group: 'WebGPU', title: 'Fire Particles', icon: 'aurora',
    description: 'Animate rising embers, smoke and drifting sparks from stable seeds.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('caldera', 'fire-particles')),
  },
  {
    id: 'webgpu/surface-weather', group: 'WebGPU', title: 'Surface Weather', icon: 'waves',
    description: 'Collect snow, wet film, puddles and raindrop rings on exposed surfaces.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('district', 'surface-weather')),
  },
  {
    id: 'webgpu/screen-reflections', group: 'WebGPU', title: 'Screen Reflections', icon: 'mirror',
    description: 'Trace reflections across glossy floors in a resolved color and depth buffer.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('district', 'screen-reflections')),
  },
  {
    id: 'webgpu/volumetric-light', group: 'WebGPU', title: 'Volumetric Light', icon: 'volume',
    description: 'Integrate directional light through haze up to the first visible surface.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('district', 'volumetric-light')),
  },
  {
    id: 'webgpu/depth-of-field', group: 'WebGPU', title: 'Depth of Field', icon: 'eye',
    description: 'Defocus a scene around the depth at the center of the lens.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('district', 'depth-of-field')),
  },
  {
    id: 'webgpu/atlas-tiles', group: 'WebGPU', title: 'Atlas Tiles', icon: 'cells',
    description: 'Repeat a padded atlas tile with stable gradients and optional palette tinting.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('atrium', 'atlas-tiles')),
  },
  {
    id: 'webgpu/surface-detail', group: 'WebGPU', title: 'Surface Detail', icon: 'texture',
    description: 'Blend fine slopes, roughness and brightness from a packed detail atlas.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('atrium', 'surface-detail')),
  },
  {
    id: 'webgpu/screen-light', group: 'WebGPU', title: 'Screen Light', icon: 'sun',
    description: 'Gather ambient occlusion, color bounce and short contact shadows from depth.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('atrium', 'screen-light')),
  },
  {
    id: 'webgpu/bilateral-upsample', group: 'WebGPU', title: 'Bilateral Upsample', icon: 'layers',
    description: 'Upsample low resolution lighting across matching depths without erasing silhouettes.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('atrium', 'bilateral-upsample')),
  },
  {
    id: 'webgpu/temporal-resolve', group: 'WebGPU', title: 'Temporal Resolve', icon: 'temporal',
    description: 'Reproject and clip a previous frame before temporal antialiasing.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('velocity', 'temporal-resolve')),
  },
  {
    id: 'webgpu/auto-exposure', group: 'WebGPU', title: 'Auto Exposure', icon: 'levels',
    description: 'Meter HDR luminance on the GPU and adapt exposure over time.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('velocity', 'auto-exposure')),
  },
  {
    id: 'webgpu/heat-haze', group: 'WebGPU', title: 'Heat Haze', icon: 'warp',
    description: 'Refract the air above bright, hot surfaces in an HDR image.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('velocity', 'heat-haze')),
  },
  {
    id: 'webgpu/motion-blur', group: 'WebGPU', title: 'Motion Blur', icon: 'steps',
    description: 'Integrate camera motion from depth and the previous projection.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('velocity', 'motion-blur')),
  },
  {
    id: 'webgpu/solar-eclipse', group: 'WebGPU', title: 'Solar Eclipse', icon: 'moon',
    description: 'Draw a dark solar disc with a luminous corona in a linear sky.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('solstice', 'solar-eclipse')),
  },
  {
    id: 'webgpu/sun-dogs', group: 'WebGPU', title: 'Sun Dogs', icon: 'sun',
    description: 'Place two parhelia and an ice halo around a low sun.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('solstice', 'sun-dogs')),
  },
  {
    id: 'webgpu/sky-veils', group: 'WebGPU', title: 'Sky Veils', icon: 'clouds',
    description: 'Layer iridescent, noctilucent and luminous cloud bands across a sky.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('solstice', 'sky-veils')),
  },
  {
    id: 'webgpu/horizon-haze', group: 'WebGPU', title: 'Horizon Haze', icon: 'sky',
    description: 'Match distant geometry to an atmospheric sky and the apparent sea horizon.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('solstice', 'horizon-haze')),
  },
  {
    id: 'animation/wind-frame', group: 'Core', title: 'Wind Frame', icon: 'wave',
    description: 'Turn a wave field without making its crests slide past a moving observer.',
    load: () => import('./core/wind-frame.js'),
  },
  {
    id: 'animation/buoyancy', group: 'Core', title: 'Buoyancy', icon: 'waves',
    description: 'Sample height and signed slopes while crossing between two moving wave fields.',
    load: () => import('./core/buoyancy.js'),
  },
  {
    id: 'webgpu/coast-depth', group: 'WebGPU', title: 'Coast Depth', icon: 'caustics',
    description: 'Read shoreline depth from a partial chart with a per-vertex fallback.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('regatta', 'coast-depth')),
  },
  {
    id: 'webgpu/ocean-grid', group: 'WebGPU', title: 'Ocean Grid', icon: 'warp',
    description: 'Displace an observer-centered water grid with a stretched outer ring and near and far fades.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('regatta', 'ocean-grid')),
  },
  {
    id: 'lighting/voxel-field', group: 'Core', title: 'Voxel Field', icon: 'cells',
    description: 'Propagate colored light through open voxel cells with deterministic palette priority.',
    load: () => import('./core/voxel-field.js'),
  },
  {
    id: 'webgpu/point-lights', group: 'WebGPU', title: 'Point Lights', icon: 'slots',
    description: 'Shade a list of finite-radius lamps and nearby diffuse emitters from a packed GPU buffer.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('geode', 'point-lights')),
  },
  {
    id: 'webgpu/light-volume', group: 'WebGPU', title: 'Light Volume', icon: 'levels',
    description: 'Blend a filtered 3D light volume into direct illumination at open and sheltered surfaces.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('geode', 'light-volume')),
  },
  {
    id: 'webgpu/shadow-filter', group: 'WebGPU', title: 'Shadow Filter', icon: 'shadow',
    description: 'Soften projected shadows with four comparison taps and an explicit bias.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('geode', 'shadow-filter')),
  },
  {
    id: 'voxel/coverage', group: 'Voxel', title: 'Coverage', icon: 'sections',
    description: 'Track resident grid cells and rebuild a narrow signed distance band around changed coverage.',
    load: () => import('./voxel/coverage.js'),
  },
  {
    id: 'voxel/ray', group: 'Voxel', title: 'Voxel Ray', icon: 'frustum',
    description: 'Sweep a beam through a maze. The first wall stops it at the exact face.',
    load: () => import('./voxel/ray.js'),
  },
  {
    id: 'voxel/reach', group: 'Voxel', title: 'Cell Reach', icon: 'cells',
    description: 'Move a lamp across the floor plan. Change its range to spill light around corners.',
    load: () => import('./voxel/reach.js'),
  },
  {
    id: 'voxel/scatter', group: 'Voxel', title: 'Patch Scatter', icon: 'stars',
    description: 'Scatter lights over a landscape. Vary density and jitter to see which pockets of high ground they occupy.',
    load: () => import('./voxel/scatter.js'),
  },
  {
    id: 'voxel/edits', group: 'Voxel', title: moduleTitle('voxel/edits'), icon: 'cells',
    description: 'Cut a path through a tiled floor and inspect the neighboring cells sent to a worker.',
    load: () => import('./voxel/edits.js'),
  },
  {
    id: 'voxel/greedy', group: 'Voxel', title: moduleTitle('voxel/greedy'), icon: 'surfaces',
    description: 'Compare individual tiles with merged rectangles as gaps and material bands change.',
    load: () => import('./voxel/greedy.js'),
  },
  {
    id: 'voxel/atlas-mesh', group: 'Voxel', title: moduleTitle('voxel/atlas-mesh'), icon: 'swatches',
    description: 'Inspect how repeated tiles, fine shapes and directional brightness share a single mesh.',
    load: () => import('./voxel/atlas-mesh.js'),
  },
  {
    id: 'webgpu/terrain-blend', group: 'WebGPU', title: 'Terrain Blend', icon: 'relief',
    description: 'Dither detailed terrain into a distant color survey at streaming boundaries.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('terraces', 'terrain-blend')),
  },
  {
    id: 'materials/tile-noise', group: 'Materials', title: 'Tile Noise', icon: 'texture',
    description: 'Bake seamless grayscale noise from seeded periodic grids.',
    load: () => import('./materials/tile-noise.js'),
  },
  {
    id: 'webgpu/tangent-normal', group: 'WebGPU', title: 'Tangent Normal', icon: 'geometry',
    description: 'Reconstruct world-space normals from a slope map without storing mesh tangents.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('terraces', 'tangent-normal')),
  },
  {
    id: 'materials/finishes', group: 'Materials', title: 'Finishes', icon: 'swatches',
    description: 'Compare seven finishes under a moving light and inspect their tiled normal maps.',
    load: () => import('./materials/finishes.js'),
  },
  {
    id: 'materials/stroke-mask', group: 'Materials', title: 'Stroke Mask', icon: 'steps',
    description: 'Rasterize progressive polylines into a compact staged mask.',
    load: () => import('./materials/stroke-mask.js'),
  },
  {
    id: 'webgpu/color-remap', group: 'WebGPU', title: 'Color Remap', icon: 'swatches',
    description: 'Recolor a shaded swatch while preserving its painted lightness.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('porcelain', 'color-remap')),
  },
  {
    id: 'webgpu/face-markings', group: 'WebGPU', title: 'Face Markings', icon: 'eye',
    description: 'Project seven procedural markings onto normalized face coordinates.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('porcelain', 'face-markings')),
  },
  {
    id: 'webgpu/probe-gloss', group: 'WebGPU', title: 'Probe Gloss', icon: 'probe',
    description: 'Sample a filtered environment cube with roughness and a grazing Fresnel highlight.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('porcelain', 'probe-gloss')),
  },
  {
    id: 'camera/tracking', group: 'Core', title: 'Tracking', icon: 'camera',
    description: 'Follow a moving subject through the shortest turn and ease the camera zoom.',
    load: () => import('./core/tracking.js'),
  },
  {
    id: 'camera/boom', group: 'Core', title: 'Boom', icon: 'frustum',
    description: 'Retract a chase camera before it hits scenery and ease it back out.',
    load: () => import('./core/boom.js'),
  },
  {
    id: 'camera/shake', group: 'Core', title: 'Shake', icon: 'wave',
    description: 'Apply a short camera impulse that weakens with distance.',
    load: () => import('./core/shake.js'),
  },
  {
    id: 'camera/landmark', group: 'Core', title: 'Landmark', icon: 'levels',
    description: 'Find a camera target by scoring and refining samples of a height field.',
    load: () => import('./core/landmark.js'),
  },
  {
    id: 'animation/stride', group: 'Core', title: 'Stride', icon: 'steps',
    description: 'Turn a cycle phase into heel strike, foot support, lift and toe pitch.',
    load: () => import('./core/stride.js'),
  },
  {
    id: 'animation/two-bone', group: 'Core', title: 'Two Bone', icon: 'nodes',
    description: 'Solve a two-link limb in its bend plane and clamp unreachable targets.',
    load: () => import('./core/two-bone.js'),
  },
  {
    id: 'animation/blink', group: 'Core', title: 'Blink', icon: 'eye',
    description: 'Close, hold and reopen eyelids on a repeatable animation track.',
    load: () => import('./core/blink.js'),
  },
  {
    id: 'animation/slider-crank', group: 'Core', title: 'Slider Crank', icon: 'reuse',
    description: 'Drive a piston with a rotating pin and a fixed-length connecting rod.',
    load: () => import('./core/slider-crank.js'),
  },
  {
    id: 'webgpu/film-stock', group: 'WebGPU', title: 'Film Stock', icon: 'swatches',
    description: 'Grade a film frame with analog, split-tone, bleach bypass or Nordic color.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('vinyl', 'film-stock')),
  },
  {
    id: 'webgpu/color-balance', group: 'WebGPU', title: 'Color Balance', icon: 'ramp',
    description: 'Balance scene color, simulate low-light vision and adjust the display contrast.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('vinyl', 'color-balance')),
  },
  {
    id: 'webgpu/sharpen', group: 'WebGPU', title: 'Sharpen', icon: 'relief',
    description: 'Recover fine edges with a contrast-adaptive five-tap filter.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('vinyl', 'sharpen')),
  },
  {
    id: 'webgpu/film-grain', group: 'WebGPU', title: 'Film Grain', icon: 'texture',
    description: 'Add time-varying film grain with more texture in the midtones.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('vinyl', 'film-grain')),
  },
  {
    id: 'webgpu/lens-drops', group: 'WebGPU', title: 'Lens Drops', icon: 'waves',
    description: 'Scatter sliding drops and wet trails across a camera lens.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('jetstream', 'lens-drops')),
  },
  {
    id: 'webgpu/lens-frost', group: 'WebGPU', title: 'Lens Frost', icon: 'stars',
    description: 'Grow a crystalline frost mask inward from the edges of glass.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('jetstream', 'lens-frost')),
  },
  {
    id: 'webgpu/radial-lens', group: 'WebGPU', title: 'Radial Lens', icon: 'optics',
    description: 'Separate color channels toward the edge of a lens and darken the corners.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('jetstream', 'radial-lens')),
  },
  {
    id: 'webgpu/solar-disc', group: 'WebGPU', title: 'Solar Disc', icon: 'sun',
    description: 'Light a sky gradient with a bright solar disc and halo.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('jetstream', 'solar-disc')),
  },
  {
    id: 'webgpu/water-absorption', group: 'WebGPU', title: 'Water Absorption', icon: 'volume',
    description: 'Tint and fade shallow water as the optical path grows.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('tidepool', 'water-absorption')),
  },
  {
    id: 'webgpu/water-glint', group: 'WebGPU', title: 'Water Glint', icon: 'mirror',
    description: 'Blend reflection and sunlight across a moving water surface.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('tidepool', 'water-glint')),
  },
  {
    id: 'webgpu/shore-foam', group: 'WebGPU', title: 'Shore Foam', icon: 'wave',
    description: 'Trace foam along a shore and vertical streaks down falling water.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('tidepool', 'shore-foam')),
  },
  {
    id: 'webgpu/refraction-window', group: 'WebGPU', title: 'Refraction Window', icon: 'warp',
    description: 'Reveal the sky through a refracted underwater window and distort submerged views.',
    load: () => import('./gpu/effects/demo.js').then(m => m.effect('tidepool', 'refraction-window')),
  },
  webgl('starfield', 'stars', 'observatory'),
  webgl('aurora', 'aurora', 'observatory'),
  webgl('meteors', 'stars', 'observatory'),
  webgl('moon', 'moon', 'observatory'),
  webgl('sky-noise', 'clouds', 'breakwater'),
  webgl('cloud-density', 'clouds', 'breakwater'),
  webgl('rainbow', 'optics', 'breakwater'),
  webgl('lightning', 'flame', 'breakwater'),
  webgl('water-waves', 'waves', 'paperboat'),
  webgl('rain-rings', 'wave', 'paperboat'),
  webgl('wind-foam', 'waves', 'paperboat'),
  webgl('caustics', 'caustics', 'paperboat'),
  webgl('film-stock', 'swatches', 'sugar'),
  webgl('color-balance', 'ramp', 'sugar'),
  webgl('sharpen', 'relief', 'sugar'),
  webgl('film-grain', 'texture', 'sugar'),
  webgl('lens-drops', 'optics', 'aerostat'),
  webgl('lens-frost', 'warp', 'aerostat'),
  webgl('radial-lens', 'eye', 'aerostat'),
  webgl('sun-halo', 'sun', 'aerostat'),
  webgl('solar-disc', 'sun', 'orbit'),
  webgl('solar-eclipse', 'moon', 'orbit'),
  webgl('lens-ghosts', 'optics', 'orbit'),
  webgl('anamorphic-streak', 'eye', 'orbit'),
  webgl('aerial-perspective', 'clouds', 'windmill'),
  webgl('wind-grass', 'wave', 'windmill'),
  webgl('light-shafts', 'sun', 'windmill'),
  webgl('torch-flame', 'flame', 'lanterns'),
  webgl('fire-particles', 'stars', 'lanterns'),
  webgl('heat-haze', 'warp', 'lanterns'),
  webgl('coast-depth', 'waves', 'tides'),
  webgl('shore-foam', 'wave', 'tides'),
  webgl('water-absorption', 'caustics', 'tides'),
  webgl('water-glint', 'sun', 'tides'),
  webgl('refraction-window', 'optics', 'mantas'),
  webgl('ocean-waves', 'waves', 'mantas'),
  webgl('planar-reflection', 'optics', 'mantas'),
  webgl('wet-ground', 'relief', 'metro'),
  webgl('rain-impacts', 'wave', 'metro'),
  webgl('screen-reflections', 'fullscreen', 'metro'),
  webgl('view-depth', 'fullscreen', 'rush'),
  webgl('motion-blur', 'warp', 'rush'),
  webgl('temporal-resolve', 'texture', 'rush'),
  webgl('autofocus', 'eye', 'morpho'),
  webgl('depth-of-field', 'optics', 'morpho'),
  webgl('auto-exposure', 'ramp', 'morpho'),
  webgl('depth-normals', 'relief', 'vault'),
  webgl('contact-shadows', 'moon', 'vault'),
  webgl('indirect-light', 'swatches', 'vault'),
  webgl('volumetric-light', 'sun', 'vault'),
  webgl('color-remap', 'swatches', 'emberfox'),
  webgl('face-markings', 'eye', 'emberfox'),
  webgl('cavity-paint', 'relief', 'peacock'),
  webgl('strand-sheen', 'waves', 'peacock'),
  webgl('volumetric-clouds', 'clouds', 'windfish'),
  webgl('sky-veils', 'stars', 'windfish'),
  webgl('weather-particles', 'vertices', 'icebreaker'),
  webgl('ocean-grid', 'waves', 'icebreaker'),
  webgl('emissive-tiles', 'flame', 'pagoda'),
  webgl('light-volume', 'levels', 'pagoda'),
  webgl('terrain-blend', 'relief', 'pagoda'),
  webgl('heightfield', 'relief', 'ridge'),
  webgl('terrain-shadows', 'shadow', 'ridge'),
  webgl('ground-snow', 'clouds', 'ridge'),
  webgl('atlas-tiles', 'swatches', 'compass'),
  webgl('parallax', 'relief', 'compass'),
  webgl('tangent-normal', 'optics', 'compass'),
  webgl('surface-detail', 'texture', 'compass'),
  webgl('ground-mist', 'clouds', 'lotus'),
  webgl('firefly-motion', 'stars', 'lotus'),
  webgl('firefly-light', 'sun', 'lotus'),
  {
    id: 'three/detail-textures', group: 'Three.js', title: 'Detail Textures', icon: 'texture',
    description: 'Change the UV density of a wood tile and compare its matching color and normal views.',
    load: () => import('./three/detail-textures.js'),
  },
  {
    id: 'three/spans', group: 'Three.js', title: 'Spans', icon: 'geometry',
    description: 'Rebuild a truss with round braces and rectangular beams as you raise its ridge.',
    load: () => import('./three/spans.js'),
  },
  {
    id: 'three/assembly', group: 'Three.js', title: 'Assembly', icon: 'batches',
    description: 'Build a stepped pavilion. Change the number of material references and see how many meshes survive the merge.',
    load: () => import('./three/assembly.js'),
  },
  {
    id: 'three/particle-instances', group: 'Three.js', title: 'Particle Instances', icon: 'layers',
    description: 'Freeze a rotating burst of colored chips to inspect their transforms, spin and shrinking silhouettes.',
    load: () => import('./three/particle-instances.js'),
  },
  {
    id: 'three/regions', group: 'Three.js', title: moduleTitle('three/regions'), icon: 'sections',
    description: 'Split the terrain into separate draw ranges and expand each box to allow for vertical displacement.',
    load: () => import('./three/regions.js'),
  },
  {
    id: 'three/trees', group: 'Three.js', title: moduleTitle('three/trees'), icon: 'matrix',
    description: 'Tilt a palm crown and move its buried pivot. The marked root stays on the ground.',
    load: () => import('./three/trees.js'),
  },
  {
    id: 'three/blades', group: 'Three.js', title: moduleTitle('three/blades'), icon: 'vertices',
    description: 'Bend an instanced grass strip and inspect how the triangles follow its curve.',
    load: () => import('./three/blades.js'),
  },
  {
    id: 'three/coverage', group: 'Three.js', title: moduleTitle('three/coverage'), icon: 'layers',
    description: 'Compare a hard mask, its filtered edge and the subset that covers water. Change the radius and band width.',
    load: () => import('./three/coverage.js'),
  },
  {
    id: 'three/shadow-focus', group: 'Three.js', title: 'Shadow Focus', icon: 'shadow',
    description: 'Compare free motion with the staircase of snapped shadow samples. Change the texel size or light direction.',
    load: () => import('./three/shadow-focus.js'),
  },
  {
    id: 'three/capture', group: 'Three.js', title: 'Capture Schedule', icon: 'waves',
    description: 'Scrub a camera pass. Compare motion, render cost and the frames selected for a new reflection.',
    load: () => import('./three/capture.js'),
  },
  {
    id: 'three/reshape', group: 'Three.js', title: 'Reshape', icon: 'geometry',
    description: 'Open a patterned shell and inspect how the cut crosses its material bands.',
    load: () => import('./three/reshape.js'),
  },
  {
    id: 'three/bind-bounds', group: 'Three.js', title: 'Bind Bounds', icon: 'boxes',
    description: 'Isolate the dominant joints of a skinned surface. Compare its moving pose with the bind-space selection.',
    load: () => import('./three/bind-bounds.js'),
  },
  {
    id: 'three/skin-geometry', group: 'Three.js', title: 'Skin Geometry', icon: 'layers',
    description: 'Blend two bone weights over a ribbon and see the joint transition follow the vertices.',
    load: () => import('./three/skin-geometry.js'),
  },
  {
    id: 'three/skeleton', group: 'Three.js', title: 'Skeleton', icon: 'nodes',
    description: 'Pose a chain from absolute joint centers and follow the local rotations to its tip.',
    load: () => import('./three/skeleton.js'),
  },
  {
    id: 'three/morph-targets', group: 'Three.js', title: 'Morph Targets', icon: 'layers',
    description: 'Fold two paper wings independently with named relative position targets.',
    load: () => import('./three/morph-targets.js'),
  },
  {
    id: 'three/shader-feature', group: 'Three.js', title: 'Shader Feature', icon: 'swatches',
    description: 'Switch a painted stripe pattern on and off across the moving sculpture.',
    load: () => import('./three/sculpture.js').then(m => m.sculpture('stripes')),
  },
  {
    id: 'three/screen-pass', group: 'Three.js', title: 'Screen Pass', icon: 'fullscreen',
    description: 'Split red and blue along the edges of a full-screen lens.',
    load: () => import('./three/sculpture.js').then(m => m.sculpture('lens')),
  },
  {
    id: 'three/temporal-value', group: 'Three.js', title: 'Temporal Value', icon: 'eye',
    description: 'Follow a moving light with a one-pixel exposure meter on the GPU.',
    load: () => import('./three/sculpture.js').then(m => m.sculpture('meter')),
  },
  {
    id: 'three/batches', group: 'Three.js', title: 'Indexed Batches', icon: 'batches',
    description: 'Combine translated meshes that share a Three.js material into batched draws.',
    load: () => import('./gpu/batches.js'),
  },
  {
    id: 'three/box-culling', group: 'Three.js', title: 'Box Culling', icon: 'boxes',
    description: 'Orange meshes pass the sphere test but their boxes fall outside the camera rectangle.',
    load: () => import('./core/box-culling.js'),
  },
  {
    id: 'three/directional-shadows', group: 'Three.js', title: 'Directional Shadows', icon: 'shadow',
    description: 'Move the sun over an arch and watch the shadows change with its elevation and filter radius.',
    load: () => import('./gpu/directional-shadows.js'),
  },
  {
    id: 'three/fullscreen-passes', group: 'Three.js', title: 'Fullscreen Passes', icon: 'fullscreen',
    description: 'Separate the colors of a procedural lens, then adjust contrast through two alternating HDR buffers.',
    load: () => import('./gpu/fullscreen-passes.js'),
  },
  {
    id: 'three/geometry-views', group: 'Three.js', title: 'Geometry Views', icon: 'views',
    description: 'Decode a vertex’s normal and color for WebGPU while sharing its original position buffer.',
    load: () => import('./core/geometry-views.js'),
  },
  {
    id: 'three/native-pass', group: 'Three.js', title: 'Native Pass', icon: 'pass',
    description: 'Draw directly into the WebGPU render pass before Three.js draws its opaque objects.',
    load: () => import('./gpu/native-pass.js'),
  },
  {
    id: 'three/planar-reflection', group: 'Three.js', title: 'Planar Reflection', icon: 'mirror',
    description: 'Orbit a crystal island and see how a mirrored camera keeps the reflection aligned with the waterline.',
    load: () => import('./core/planar-reflection.js'),
  },
  {
    id: 'three/sky-harmonics', group: 'Three.js', title: 'Sky Harmonics', icon: 'probe',
    description: 'Explore how six faces of a sky cube light a sphere through nine spherical harmonic coefficients.',
    load: () => import('./core/sky-harmonics.js'),
  },
  {
    id: 'three/sky-probe', group: 'Three.js', title: 'Sky Probe', icon: 'sky',
    description: 'Compare three metallic finishes under a changing sky. Adjust roughness or freeze the environment capture.',
    load: () => import('./gpu/sky-probe.js'),
  },
  {
    id: 'three/static-draws', group: 'Three.js', title: 'Static Draws', icon: 'reuse',
    description: 'Reuse prepared draws for static meshes that share a node material.',
    load: () => import('./gpu/static-draws.js'),
  },
  {
    id: 'three/surface-geometry', group: 'Three.js', title: 'Surface Geometry', icon: 'steps',
    description: 'Inspect a voxel mesh, its bounds and the arrays shared with Three.js.',
    load: () => import('./core/surface-geometry.js'),
  },
  {
    id: 'three/temporal-camera', group: 'Three.js', title: 'Temporal Camera', icon: 'temporal',
    description: 'Pan the camera, then reproject the blue shape to align it with the orange outline from the previous frame.',
    load: () => import('./core/temporal-camera.js'),
  },
  {
    id: 'three/uniform-uploads', group: 'Three.js', title: 'Uniform Uploads', icon: 'uploads',
    description: 'Compare individual uniform updates with a single upload per small group.',
    load: () => import('./gpu/uniform-uploads.js'),
  },
  {
    id: 'three/volume-uploads', group: 'Three.js', title: 'Volume Uploads', icon: 'volume',
    description: 'Explore a 3D texture and compare per-slice uploads with one volume write.',
    load: () => import('./gpu/volume-uploads.js'),
  },
]
