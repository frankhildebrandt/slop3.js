import type { Compose, ImageSource } from './stage.js'

export interface Dial {
  label: string
  value: number
  module?: string
}

interface SceneBase {
  title: string
  start: number
  dials: Dial[]
  history?: boolean
}

export interface ScreenProgram {
  fragment: string
  post?: string
  historySeconds?: number
  volume?: 'cloud' | 'light'
}

export interface GlslScene extends SceneBase {
  language: 'glsl'
  load(): Promise<{ default: ScreenProgram }>
}

interface WgslScene extends SceneBase {
  language?: 'wgsl'
  load(): Promise<{ default: Program | Compose }>
}

export type Scene = GlslScene | WgslScene

export interface Program {
  fragment: string
  texture?: () => ImageSource
  post?: string
}

export const scenes: Record<string, Scene> = {
  uplift: {
    title: 'Ridge Rider', start: 2.45,
    dials: [
      { label: 'Bank', value: 67, module: 'physics/glider' },
      { label: 'Slope wind', value: 59, module: 'physics/airflow' },
      { label: 'Thermals', value: 65, module: 'physics/thermals' },
      { label: 'Cloud streets', value: 76, module: 'physics/cloud-streets' },
    ],
    load: () => import('./uplift.js'),
  },
  resonator: {
    title: 'Glass Harmonics', start: 1.64,
    dials: [
      { label: 'Pitch', value: 53, module: 'audio/partials' },
      { label: 'Breath', value: 34, module: 'audio/signal' },
      { label: 'Pan', value: 47, module: 'audio/spatial' },
      { label: 'Attack', value: 78, module: 'audio/textures' },
    ],
    load: () => import('./resonator.js'),
  },
  funicular: {
    title: 'Last Cabin', start: 3.24,
    dials: [
      { label: 'Crossing', value: 54, module: 'geometry/cable' },
      { label: 'Departure', value: 51, module: 'animation/cruise' },
      { label: 'Sag', value: 63, module: 'animation/interpolation' },
      { label: 'Snowline', value: 71, module: 'terrain/noise' },
    ],
    load: () => import('./funicular.js'),
  },
  cartographer: {
    title: 'Lost Bearings', start: 4.2,
    dials: [
      { label: 'Heading', value: 37, module: 'navigation/course' },
      { label: 'Scale', value: 46, module: 'navigation/viewport' },
      { label: 'Tide', value: 43, module: 'terrain/islands' },
      { label: 'Shoals', value: 78, module: 'terrain/coast' },
    ],
    load: () => import('./cartographer.js'),
  },
  sluice: {
    title: 'Waterworks', start: 2.2,
    dials: [
      { label: 'Valve', value: 53, module: 'voxel/liquid' },
      { label: 'Head', value: 61, module: 'voxel/pressure' },
      { label: 'Piston', value: 38, module: 'voxel/displacement' },
      { label: 'Grid', value: 74, module: 'voxel/lattice' },
    ],
    load: () => import('./sluice.js'),
  },
  hare: {
    title: 'Clover Crossing', start: 1.2,
    dials: [
      { label: 'Hop', value: 42, module: 'navigation/walk' },
      { label: 'Landing', value: 64, module: 'navigation/footing' },
      { label: 'Push', value: 56, module: 'physics/impulse' },
      { label: 'Step', value: 37, module: 'physics/ledge' },
    ],
    load: () => import('./hare.js'),
  },
  boxcar: {
    title: 'Midnight Express', start: 1.52,
    dials: [
      { label: 'Rail position', value: 52, module: 'geometry/grid-track' },
      { label: 'Grades', value: 49, module: 'navigation/grades' },
      { label: 'Elevation', value: 75, module: 'navigation/track-profile' },
      { label: 'Signal', value: 45, module: 'navigation/circuits' },
    ],
    load: () => import('./boxcar.js'),
  },
  angler: {
    title: 'Into the Abyss', start: 2.34,
    dials: [
      { label: 'Target', value: 68, module: 'simulation/threat' },
      { label: 'Range', value: 56, module: 'navigation/neighbors' },
      { label: 'Visibility', value: 52, module: 'voxel/sight' },
      { label: 'Glow radius', value: 80, module: 'geometry/intersections' },
    ],
    load: () => import('./angler.js'),
  },
  moonwalk: {
    title: 'One Small Step', start: 3.5,
    dials: [
      { label: 'Stride', value: 42, module: 'three/stride-leg' },
      { label: 'Reach', value: 59, module: 'three/arm-reach' },
      { label: 'Flag', value: 64, module: 'three/pose-tracks' },
      { label: 'Tracks', value: 55, module: 'audio/footfalls' },
    ],
    load: () => import('./moonwalk.js'),
  },
  headland: {
    title: 'Stormwatch', start: 7.27,
    dials: [
      { label: 'Weather', value: 66, module: 'simulation/precipitation' },
      { label: 'Lightning', value: 73, module: 'simulation/lightning' },
      { label: 'Clouds', value: 42, module: 'simulation/phase-choices' },
      { label: 'Cliffs', value: 63, module: 'terrain/relief' },
    ],
    load: () => import('./headland.js'),
  },
  tumbler: {
    title: 'The Last Seal', start: 4.22,
    dials: [
      { label: 'Charge', value: 72, module: 'input/hold' },
      { label: 'Double tap', value: 28, module: 'input/buttons' },
      { label: 'Seals', value: 75, module: 'simulation/quests' },
      { label: 'Ticks', value: 52, module: 'simulation/step' },
    ],
    load: () => import('./tumbler.js'),
  },
  hollow: {
    title: 'Crystal Vault', start: 2.77,
    dials: [
      { label: 'Vault', value: 48, module: 'voxel/caves' },
      { label: 'Gates', value: 64, module: 'voxel/brush' },
      { label: 'Stones', value: 57, module: 'voxel/runs' },
      { label: 'River', value: 55, module: 'terrain/river' },
    ],
    load: () => import('./hollow.js'),
  },
  courier: {
    title: 'Cloud Courier', start: 2.8,
    dials: [
      { label: 'Bank', value: 58, module: 'three/volume-box' },
      { label: 'Storm front', value: 34, module: 'animation/cloud-decks' },
      { label: 'Clouds', value: 76, module: 'render/nearest' },
      { label: 'Sun trail', value: 65, module: 'geometry/strip-distance' },
    ],
    load: () => import('./courier.js'),
  },
  puddles: {
    title: 'Rain Check', start: 1.82,
    dials: [
      { label: 'Wind', value: 43, module: 'animation/drift' },
      { label: 'Rainfall', value: 75, module: 'three/particle-quads' },
      { label: 'Street', value: 52, module: 'render/sample-window' },
      { label: 'Puddles', value: 67, module: 'terrain/weather-grid' },
    ],
    load: () => import('./puddles.js'),
  },
  breach: {
    title: 'Whale Song', start: 2.26,
    dials: [
      { label: 'Leap', value: 69, module: 'voxel/submersion' },
      { label: 'Swell', value: 67, module: 'animation/sea-state' },
      { label: 'Glitter', value: 68, module: 'three/ocean-plane' },
      { label: 'Horizon', value: 43, module: 'terrain/border-strips' },
    ],
    load: () => import('./breach.js'),
  },
  lamplight: {
    title: 'Mothlight', start: 3.15,
    dials: [
      { label: 'Orbit', value: 57, module: 'lighting/emitters' },
      { label: 'Sparks', value: 74, module: 'geometry/fire-motes' },
      { label: 'Wings', value: 73, module: 'three/point-sprites' },
      { label: 'Wick', value: 85, module: 'lighting/packed-lights' },
    ],
    load: () => import('./lamplight.js'),
  },
  driftmine: {
    title: 'Amethyst Express', start: 3.3,
    dials: [
      { label: 'Journey', value: 51, module: 'render/exchange' },
      { label: 'Crystal seam', value: 64, module: 'voxel/column-window' },
      { label: 'Cavern', value: 72, module: 'render/residency' },
      { label: 'Headlamp', value: 84, module: 'lighting/field-plan' },
    ],
    load: () => import('./driftmine.js'),
  },
  orbiter: {
    title: 'Pocket Orbit', start: 2.1,
    dials: [
      { label: 'Assembly', value: 86, module: 'voxel/layers' },
      { label: 'Spin', value: 54, module: 'voxel/packing' },
      { label: 'Eclipse', value: 42, module: 'voxel/occlusion' },
      { label: 'Thrusters', value: 76, module: 'voxel/face-mask' },
    ],
    load: () => import('./orbiter.js'),
  },
  cenote: {
    title: 'Opal Springs', start: 3.71,
    dials: [
      { label: 'Cascade', value: 68, module: 'voxel/water-mesh' },
      { label: 'Current', value: 57, module: 'voxel/water-vertices' },
      { label: 'Limestone', value: 63, module: 'voxel/block-faces' },
      { label: 'Orbit', value: 54, module: 'voxel/neighborhood' },
    ],
    load: () => import('./cenote.js'),
  },
  koi: {
    title: 'Gilded Current', start: 1.75,
    dials: [
      { label: 'Ripple', value: 65, module: 'render/tile-order' },
      { label: 'Assembly', value: 88, module: 'render/publication' },
      { label: 'Patina', value: 52, module: 'render/snapshots' },
      { label: 'Gold', value: 75, module: 'render/cache' },
    ],
    load: () => import('./koi.js'),
  },
  cypress: {
    title: 'Path of Fireflies', start: 2.82,
    dials: [
      { label: 'Mist', value: 51, module: 'terrain/mist-floor' },
      { label: 'Moonlight', value: 73, module: 'lighting/sky-cache' },
      { label: 'Lanterns', value: 80, module: 'lighting/mesh' },
      { label: 'Passage', value: 42, module: 'voxel/skyline' },
    ],
    load: () => import('./cypress.js'),
  },
  prism: {
    title: 'Pulse Array', start: 2.65,
    dials: [
      { label: 'Twist', value: 76, module: 'three/instance-storage' },
      { label: 'Pitch', value: 51, module: 'three/column' },
      { label: 'Aperture', value: 62, module: 'three/section-view' },
      { label: 'Spectrum', value: 52, module: 'three/terrain-geometry' },
    ],
    load: () => import('./prism.js'),
  },
  atoll: {
    title: 'Amber Atoll', start: 3.2,
    dials: [
      { label: 'Lean', value: 58, module: 'three/trees' },
      { label: 'Channel', value: 53, module: 'terrain/anchors' },
      { label: 'Grove', value: 87, module: 'terrain/grove' },
      { label: 'Fronds', value: 67, module: 'geometry/canopy' },
    ],
    load: () => import('./atoll.js'),
  },
  monarch: {
    title: 'Monarch Meadow', start: 2.1,
    dials: [
      { label: 'Breeze', value: 58, module: 'three/blades' },
      { label: 'Growth', value: 67, module: 'terrain/grass' },
      { label: 'Flight', value: 54 },
      { label: 'Season', value: 45 },
    ],
    load: () => import('./monarch.js'),
  },
  citadel: {
    title: 'Skybound Citadel', start: 1.8,
    dials: [
      { label: 'Assembly', value: 89, module: 'render/jobs' },
      { label: 'Orbit', value: 56, module: 'voxel/greedy' },
      { label: 'Lanterns', value: 77, module: 'voxel/edits' },
      { label: 'Twilight', value: 56, module: 'voxel/atlas-mesh' },
    ],
    load: () => import('./citadel.js'),
  },
  sakura: {
    title: 'Petals on the Peak', start: 3.6,
    dials: [
      { label: 'Uplift', value: 63, module: 'terrain/mesh' },
      { label: 'Snow', value: 62, module: 'terrain/surface-map' },
      { label: 'Blossom', value: 74 },
      { label: 'Orbit', value: 53 },
    ],
    load: () => import('./sakura.js'),
  },
  ravine: {
    title: 'The Silk Falls', start: 2.5,
    dials: [
      { label: 'Drop', value: 64, module: 'terrain/skirts' },
      { label: 'Summits', value: 57, module: 'terrain/edges' },
      { label: 'Foothills', value: 58, module: 'terrain/blend' },
      { label: 'Mist', value: 65 },
    ],
    load: () => import('./ravine.js'),
  },
  sonar: {
    title: 'Abyss Survey', start: 1.72,
    dials: [
      { label: 'Dive', value: 54, module: 'terrain/tiles' },
      { label: 'Range', value: 62, module: 'terrain/detail' },
      { label: 'Rim', value: 70, module: 'terrain/ring' },
      { label: 'Echo', value: 69 },
    ],
    load: () => import('./sonar.js'),
  },
  orrery: {
    title: 'The Astral Vault', start: 2.7,
    dials: [
      { label: 'Sweep', value: 63, module: 'voxel/ray' },
      { label: 'Reach', value: 74, module: 'voxel/reach' },
      { label: 'Spill', value: 77, module: 'lighting/visibility' },
      { label: 'Orbit', value: 52 },
    ],
    load: () => import('./orrery.js'),
  },
  mooncap: {
    title: 'Mooncap Grove', start: 3.27,
    dials: [
      { label: 'Fireflies', value: 81, module: 'voxel/scatter' },
      { label: 'Pools', value: 64, module: 'lighting/budget' },
      { label: 'Breeze', value: 63 },
      { label: 'Gills', value: 68 },
    ],
    load: () => import('./mooncap.js'),
  },
  neonport: {
    title: 'Electric Harbor', start: 2.3,
    dials: [
      { label: 'Transit', value: 61, module: 'lighting/columns' },
      { label: 'Falloff', value: 46, module: 'lighting/palette' },
      { label: 'Beacons', value: 82, module: 'lighting/clusters' },
      { label: 'Waves', value: 62 },
    ],
    load: () => import('./neonport.js'),
  },
  viaduct: {
    title: 'Glacier Express', start: 1.85,
    dials: [
      { label: 'Journey', value: 62, module: 'animation/travel' },
      { label: 'Dwell', value: 42, module: 'animation/stop-cycle' },
      { label: 'Grade', value: 72, module: 'geometry/path' },
      { label: 'Sun', value: 60 },
    ],
    load: () => import('./viaduct.js'),
  },
  aether: {
    title: 'The Cloud Clipper', start: 2.36,
    dials: [
      { label: 'Turn', value: 64, module: 'geometry/offset-curve' },
      { label: 'Cabin', value: 61, module: 'geometry/chamfer' },
      { label: 'Propellers', value: 67 },
      { label: 'Clouds', value: 75 },
    ],
    load: () => import('./aether.js'),
  },
  firebird: {
    title: 'Phoenix Rising', start: 2.15,
    dials: [
      { label: 'Wings', value: 78 },
      { label: 'Embers', value: 78, module: 'animation/particles' },
      { label: 'Flares', value: 65, module: 'geometry/billboards' },
      { label: 'Eclipse', value: 66 },
    ],
    load: () => import('./firebird.js'),
  },
  sunstag: {
    title: 'Crown of Dawn', start: 2.47,
    dials: [
      { label: 'Gait', value: 86, module: 'animation/quadruped' },
      { label: 'Antlers', value: 66, module: 'geometry/tube' },
      { label: 'Sunrise', value: 65 },
      { label: 'Sparks', value: 75 },
    ],
    load: () => import('./sunstag.js'),
  },
  skiff: {
    title: 'Jade Passage', start: 2.15,
    dials: [
      { label: 'Stroke', value: 74, module: 'animation/rowing' },
      { label: 'Moon', value: 61 },
      { label: 'Ripples', value: 49 },
      { label: 'Lanterns', value: 75 },
    ],
    load: () => import('./skiff.js'),
  },
  filigree: {
    title: 'Star Lantern', start: 1.7,
    dials: [
      { label: 'Turn', value: 54, module: 'geometry/clip' },
      { label: 'Curvature', value: 75, module: 'geometry/subdivide' },
      { label: 'Width', value: 62, module: 'geometry/silhouette' },
      { label: 'Firelight', value: 69 },
    ],
    load: () => import('./filigree.js'),
  },
  emberfox: {
    language: 'glsl', title: 'Foxfire', start: 2.8,
    dials: [
      { label: 'Pigment', value: 65, module: 'webgl/color-remap' },
      { label: 'Marking', value: 42, module: 'webgl/face-markings' },
      { label: 'Dusk', value: 50 },
      { label: 'Embers', value: 75 },
    ],
    load: () => import('../../gl/emberfox.js'),
  },
  peacock: {
    language: 'glsl', title: 'Sapphire fan', start: 2.45,
    dials: [
      { label: 'Relief', value: 70, module: 'webgl/cavity-paint' },
      { label: 'Silk', value: 83, module: 'webgl/strand-sheen' },
      { label: 'Fan', value: 80 },
      { label: 'Sun', value: 65 },
    ],
    load: () => import('../../gl/peacock.js'),
  },
  standard: {
    title: 'Sun standard', start: 3.5,
    dials: [
      { label: 'Wind', value: 61, module: 'animation/drape' },
      { label: 'Fluting', value: 65, module: 'geometry/sculpt' },
      { label: 'Patina', value: 77, module: 'geometry/cavity' },
      { label: 'Weave', value: 68, module: 'materials/finishes' },
    ],
    load: () => import('./standard.js'),
  },
  windfish: {
    language: 'glsl', title: 'Wind carp', start: 2.45,
    dials: [
      { label: 'Cloud cover', value: 64, module: 'webgl/volumetric-clouds' },
      { label: 'Pearl sky', value: 68, module: 'webgl/sky-veils' },
      { label: 'Tail wind', value: 57 },
      { label: 'Sun height', value: 52 },
    ],
    load: () => import('../../gl/windfish.js'),
  },
  icebreaker: {
    language: 'glsl', title: 'Icebreaker', start: 4.8,
    dials: [
      { label: 'Snowfall', value: 48, module: 'webgl/weather-particles' },
      { label: 'Swell', value: 64, module: 'webgl/ocean-grid' },
      { label: 'Twilight', value: 61 },
      { label: 'Searchlight', value: 77 },
    ],
    load: () => import('../../gl/icebreaker.js'),
  },
  pagoda: {
    language: 'glsl', title: 'Ember shrine', start: 2.9,
    dials: [
      { label: 'Embers', value: 84, module: 'webgl/emissive-tiles' },
      { label: 'Lantern glow', value: 71, module: 'webgl/light-volume' },
      { label: 'Rock detail', value: 72, module: 'webgl/terrain-blend' },
      { label: 'Moonrise', value: 58 },
    ],
    load: () => import('../../gl/pagoda.js'),
  },
  ridge: {
    language: 'glsl', title: 'Alpenglow', start: 3.5,
    dials: [
      { label: 'Ridge height', value: 72, module: 'webgl/heightfield' },
      { label: 'Sun angle', value: 32, module: 'webgl/terrain-shadows' },
      { label: 'Snow cover', value: 73, module: 'webgl/ground-snow' },
      { label: 'Bank', value: 60 },
    ],
    load: () => import('../../gl/ridge.js'),
  },
  compass: {
    language: 'glsl', title: 'True north', start: 1.6,
    dials: [
      { label: 'Enamel', value: 84, module: 'webgl/atlas-tiles' },
      { label: 'Engraving', value: 74, module: 'webgl/parallax' },
      { label: 'Bevel', value: 67, module: 'webgl/tangent-normal' },
      { label: 'Patina', value: 64, module: 'webgl/surface-detail' },
    ],
    load: () => import('../../gl/compass.js'),
  },
  lotus: {
    language: 'glsl', title: 'Night bloom', start: 2.3,
    dials: [
      { label: 'Mist', value: 60, module: 'webgl/ground-mist' },
      { label: 'Flight', value: 67, module: 'webgl/firefly-motion' },
      { label: 'Glow', value: 80, module: 'webgl/firefly-light' },
      { label: 'Petals', value: 80 },
    ],
    load: () => import('../../gl/lotus.js'),
  },
  morpho: {
    language: 'glsl', title: 'Blue morpho', start: 2.4,
    dials: [
      { label: 'Focus point', value: 52, module: 'webgl/autofocus' },
      { label: 'Aperture', value: 74, module: 'webgl/depth-of-field' },
      { label: 'Exposure', value: 55, module: 'webgl/auto-exposure' },
      { label: 'Wingbeat', value: 54 },
    ],
    load: () => import('../../gl/morpho.js'),
  },
  rush: {
    language: 'glsl', title: 'Photon run', start: 3.1,
    dials: [
      { label: 'Camera depth', value: 54, module: 'webgl/view-depth' },
      { label: 'Shutter', value: 63, module: 'webgl/motion-blur' },
      { label: 'History', value: 68, module: 'webgl/temporal-resolve' },
      { label: 'Thrust', value: 62 },
    ],
    load: () => import('../../gl/rush.js'),
  },
  vault: {
    language: 'glsl', title: 'Sun vault', start: 4.2,
    dials: [
      { label: 'Stone relief', value: 67, module: 'webgl/depth-normals' },
      { label: 'Contact shadows', value: 90, module: 'webgl/contact-shadows' },
      { label: 'Color bounce', value: 80, module: 'webgl/indirect-light' },
      { label: 'Sunbeams', value: 71, module: 'webgl/volumetric-light' },
    ],
    load: () => import('../../gl/vault.js'),
  },
  mantas: {
    language: 'glsl', title: 'Manta passage', start: 3.7,
    dials: [
      { label: 'Dive depth', value: 57, module: 'webgl/refraction-window' },
      { label: 'Swell', value: 62, module: 'webgl/ocean-waves' },
      { label: 'Reef mirror', value: 79, module: 'webgl/planar-reflection' },
      { label: 'Wingbeat', value: 64 },
    ],
    load: () => import('../../gl/mantas.js'),
  },
  metro: {
    language: 'glsl', title: 'Midnight tram', start: 5.3,
    dials: [
      { label: 'Wet pavement', value: 86, module: 'webgl/wet-ground' },
      { label: 'Raindrops', value: 69, module: 'webgl/rain-impacts' },
      { label: 'Reflections', value: 91, module: 'webgl/screen-reflections' },
      { label: 'Approach', value: 56 },
    ],
    load: () => import('../../gl/metro.js'),
  },
  tides: {
    language: 'glsl', title: 'Jade atoll', start: 2.9,
    dials: [
      { label: 'Tide', value: 56, module: 'webgl/coast-depth' },
      { label: 'Surf', value: 79, module: 'webgl/shore-foam' },
      { label: 'Absorption', value: 68, module: 'webgl/water-absorption' },
      { label: 'Sun glitter', value: 82, module: 'webgl/water-glint' },
    ],
    load: () => import('../../gl/tides.js'),
  },
  orbit: {
    language: 'glsl', title: 'Ring shadow', start: 3.6,
    dials: [
      { label: 'Sunlight', value: 88, module: 'webgl/solar-disc' },
      { label: 'Totality', value: 34, module: 'webgl/solar-eclipse' },
      { label: 'Lens ghosts', value: 61, module: 'webgl/lens-ghosts' },
      { label: 'Light streak', value: 68, module: 'webgl/anamorphic-streak' },
    ],
    load: () => import('../../gl/orbit.js'),
  },
  windmill: {
    language: 'glsl', title: 'Tulip valley', start: 2.4,
    dials: [
      { label: 'Valley mist', value: 60, module: 'webgl/aerial-perspective' },
      { label: 'Gusts', value: 65, module: 'webgl/wind-grass' },
      { label: 'Sunbeams', value: 76, module: 'webgl/light-shafts' },
      { label: 'Sails', value: 43 },
    ],
    load: () => import('../../gl/windmill.js'),
  },
  lanterns: {
    language: 'glsl', title: 'River lights', start: 4.8,
    dials: [
      { label: 'Firelight', value: 84, module: 'webgl/torch-flame' },
      { label: 'Sparks', value: 72, module: 'webgl/fire-particles' },
      { label: 'Heat haze', value: 64, module: 'webgl/heat-haze' },
      { label: 'Lift', value: 48 },
    ],
    load: () => import('../../gl/lanterns.js'),
  },
  observatory: {
    language: 'glsl', title: 'Deep sky', start: 4.2,
    dials: [
      { label: 'Starlight', value: 75, module: 'webgl/starfield' },
      { label: 'Curtains', value: 62, module: 'webgl/aurora' },
      { label: 'Meteor shower', value: 78, module: 'webgl/meteors' },
      { label: 'Lunar phase', value: 39, module: 'webgl/moon' },
    ],
    load: () => import('../../gl/observatory.js'),
  },
  breakwater: {
    language: 'glsl', title: 'Storm signal', start: 2.8,
    dials: [
      { label: 'Turbulence', value: 55, module: 'webgl/sky-noise' },
      { label: 'Storm cover', value: 68, module: 'webgl/cloud-density' },
      { label: 'Double rainbow', value: 78, module: 'webgl/rainbow' },
      { label: 'Lightning', value: 82, module: 'webgl/lightning' },
    ],
    load: () => import('../../gl/breakwater.js'),
  },
  paperboat: {
    language: 'glsl', title: 'Paper voyage', start: 3.2,
    dials: [
      { label: 'Current', value: 61, module: 'webgl/water-waves' },
      { label: 'Rain', value: 52, module: 'webgl/rain-rings' },
      { label: 'Foam', value: 53, module: 'webgl/wind-foam' },
      { label: 'Sunlight', value: 86, module: 'webgl/caustics' },
    ],
    load: () => import('../../gl/paperboat.js'),
  },
  relay: {
    language: 'glsl', title: 'Last transmission', start: 2.15,
    dials: [
      { label: 'Ink pressure', value: 76, module: 'webgl/ink-print' },
      { label: 'Interference', value: 12, module: 'webgl/signal-tear' },
      { label: 'Dish tilt', value: 52 },
      { label: 'Sun height', value: 63 },
    ],
    load: () => import('../../gl/relay.js'),
  },
  harbour: {
    language: 'glsl', title: 'Harbour watch', start: 5.26,
    dials: [
      { label: 'Scan lines', value: 47, module: 'webgl/crt-raster' },
      { label: 'Vertical size', value: 98 },
      { label: 'Range', value: 37 },
      { label: 'Decay rate', value: 61 },
    ],
    load: () => import('../../gl/harbour.js'),
  },
  resonance: {
    language: 'glsl', title: 'Prismatic current', start: 3.09,
    dials: [
      { label: 'Spectrum', value: 61, module: 'webgl/spectral-tunnel' },
      { label: 'Soap film', value: 85, module: 'webgl/soap-film' },
      { label: 'Twist', value: 39 },
      { label: 'Hue', value: 42 },
    ],
    load: () => import('../../gl/resonance.js'),
  },
  sugar: {
    language: 'glsl', title: 'Candy chrome', start: 6.4,
    dials: [
      { label: 'Film stock', value: 32, module: 'webgl/film-stock' },
      { label: 'Temperature', value: 57, module: 'webgl/color-balance' },
      { label: 'Sharpness', value: 54, module: 'webgl/sharpen' },
      { label: 'Grain', value: 12, module: 'webgl/film-grain' },
    ],
    load: () => import('../../gl/sugar.js'),
  },
  aerostat: {
    language: 'glsl', title: 'Balloon valley', start: 2.7,
    dials: [
      { label: 'Rain on glass', value: 28, module: 'webgl/lens-drops' },
      { label: 'Frost', value: 54, module: 'webgl/lens-frost' },
      { label: 'Lens edges', value: 50, module: 'webgl/radial-lens' },
      { label: 'Ice halo', value: 85, module: 'webgl/sun-halo' },
    ],
    load: () => import('../../gl/aerostat.js'),
  },
  polar: {
    title: 'Polar night', start: 6.8,
    dials: [
      { label: 'Violet', value: 12, module: 'aurora' },
      { label: 'Starlight', value: 58, module: 'starfield' },
      { label: 'Moon phase', value: 42, module: 'moon' },
      { label: 'Ripples', value: 34 },
    ],
    load: () => import('./polar.js'),
  },
  ocean: {
    title: 'After the storm', start: 8,
    dials: [
      { label: 'Swell', value: 52, module: 'ocean-waves' },
      { label: 'Cloud cover', value: 45, module: 'volumetric-clouds' },
      { label: 'Turn to rainbow', value: 0, module: 'sky-optics' },
      { label: 'Sun shafts', value: 56, module: 'sun-shafts' },
    ],
    load: () => import('./ocean.js'),
  },
  ruins: {
    title: 'Sunken city', start: 3,
    dials: [
      { label: 'Caustics', value: 78, module: 'caustics' },
      { label: 'Dive depth', value: 42 },
      { label: 'Turbidity', value: 38 },
    ],
    load: () => import('./ruins.js'),
  },
  forge: {
    title: 'Heart of fire', start: 2.6,
    dials: [
      { label: 'Flame height', value: 74, module: 'flame-smoke' },
      { label: 'Stone relief', value: 92, module: 'parallax' },
      { label: 'Smoke', value: 62 },
      { label: 'Embers', value: 70 },
    ],
    load: () => import('./forge.js'),
  },
  meadow: {
    title: 'Glow meadow', start: 4.23,
    dials: [
      { label: 'Wind', value: 64, module: 'wind-grass' },
      { label: 'Firefly glow', value: 83, module: 'firefly-light' },
      { label: 'Petals', value: 69, module: 'weather-particles' },
      { label: 'Low mist', value: 56, module: 'ground-mist' },
    ],
    load: () => import('./meadow.js'),
  },
  caldera: {
    title: 'Caldera', start: 7.1,
    dials: [
      { label: 'Sun angle', value: 42, module: 'terrain-shadows' },
      { label: 'Haze', value: 41, module: 'aerial-perspective' },
      { label: 'Magma', value: 92, module: 'emissive-tiles' },
      { label: 'Sparks', value: 76, module: 'fire-particles' },
    ],
    load: () => import('./caldera.js'),
  },
  district: {
    title: 'After midnight', start: 2.8,
    dials: [
      { label: 'Rainfall', value: 85, module: 'surface-weather' },
      { label: 'Reflections', value: 96, module: 'screen-reflections' },
      { label: 'Light beams', value: 57, module: 'volumetric-light' },
      { label: 'Aperture', value: 58, module: 'depth-of-field' },
    ],
    load: () => import('./district.js'),
  },
  atrium: {
    title: 'The atrium', start: 5.8,
    dials: [
      { label: 'Mosaic', value: 93, module: 'atlas-tiles' },
      { label: 'Stone grain', value: 68, module: 'surface-detail' },
      { label: 'Bounce light', value: 82, module: 'screen-light' },
      { label: 'Edge recovery', value: 100, module: 'bilateral-upsample' },
    ],
    load: () => import('./atrium.js'),
  },
  velocity: {
    title: 'Light speed', start: 5.15, history: true,
    dials: [
      { label: 'Stability', value: 86, module: 'temporal-resolve' },
      { label: 'Metering', value: 82, module: 'auto-exposure' },
      { label: 'Heat haze', value: 80, module: 'heat-haze' },
      { label: 'Shutter', value: 64, module: 'motion-blur' },
    ],
    load: () => import('./velocity.js'),
  },
  solstice: {
    title: 'Totality', start: 3.6,
    dials: [
      { label: 'Totality', value: 94, module: 'solar-eclipse' },
      { label: 'Ice halos', value: 76, module: 'sun-dogs' },
      { label: 'Cloud ribbons', value: 62, module: 'sky-veils' },
      { label: 'Sea haze', value: 36, module: 'horizon-haze' },
    ],
    load: () => import('./solstice.js'),
  },
  regatta: {
    title: 'Trade winds', start: 5.5,
    dials: [
      { label: 'Wind turn', value: 49, module: 'animation/wind-frame' },
      { label: 'Boat pitch', value: 82, module: 'animation/buoyancy' },
      { label: 'Shallows', value: 73, module: 'coast-depth' },
      { label: 'Swell', value: 78, module: 'ocean-grid' },
    ],
    load: () => import('./regatta.js'),
  },
  geode: {
    title: 'Inside the geode', start: 3.4,
    dials: [
      { label: 'Lantern reach', value: 78, module: 'lighting/voxel-field' },
      { label: 'Point lights', value: 86, module: 'point-lights' },
      { label: 'Bounced light', value: 94, module: 'light-volume' },
      { label: 'Occlusion', value: 81, module: 'shadow-filter' },
    ],
    load: () => import('./geode.js'),
  },
  terraces: {
    title: 'Living atlas', start: 2.1,
    dials: [
      { label: 'Survey radius', value: 58, module: 'voxel/coverage' },
      { label: 'Level of detail', value: 76, module: 'terrain-blend' },
      { label: 'Strata', value: 85, module: 'materials/tile-noise' },
      { label: 'Relief', value: 94, module: 'tangent-normal' },
    ],
    load: () => import('./terraces.js'),
  },
  porcelain: {
    title: 'Gilded porcelain', start: 4.8,
    dials: [
      { label: 'Gold seams', value: 76, module: 'materials/stroke-mask' },
      { label: 'Glaze', value: 92, module: 'color-remap' },
      { label: 'Paint', value: 78, module: 'face-markings' },
      { label: 'Reflections', value: 74, module: 'probe-gloss' },
    ],
    load: () => import('./porcelain.js'),
  },
  highpass: {
    title: 'First ascent', start: 4.2,
    dials: [
      { label: 'Focus', value: 58, module: 'camera/tracking' },
      { label: 'Boom length', value: 56, module: 'camera/boom' },
      { label: 'Gusts', value: 34, module: 'camera/shake' },
      { label: 'Peak bias', value: 71, module: 'camera/landmark' },
    ],
    load: () => import('./highpass.js'),
  },
  clockwork: {
    title: 'Brass & cobalt', start: 2.9,
    dials: [
      { label: 'Stride', value: 57, module: 'animation/stride' },
      { label: 'Knee lift', value: 46, module: 'animation/two-bone' },
      { label: 'Blink', value: 62, module: 'animation/blink' },
      { label: 'Crank radius', value: 67, module: 'animation/slider-crank' },
    ],
    load: () => import('./clockwork.js'),
  },
  vinyl: {
    title: 'Side B', start: 1.65,
    dials: [
      { label: 'Film stock', value: 62, module: 'film-stock' },
      { label: 'Warmth', value: 62, module: 'color-balance' },
      { label: 'Sharpness', value: 64, module: 'sharpen' },
      { label: 'Film grain', value: 42, module: 'film-grain' },
    ],
    load: () => import('./vinyl.js'),
  },
  jetstream: {
    title: 'Above the storm', start: 5.3,
    dials: [
      { label: 'Rain', value: 46, module: 'lens-drops' },
      { label: 'Frost', value: 48, module: 'lens-frost' },
      { label: 'Lens edges', value: 58, module: 'radial-lens' },
      { label: 'Sunrise', value: 69, module: 'solar-disc' },
    ],
    load: () => import('./jetstream.js'),
  },
  tidepool: {
    title: 'Beneath the lilies', start: 3.25,
    dials: [
      { label: 'Depth', value: 53, module: 'water-absorption' },
      { label: 'Sun glints', value: 81, module: 'water-glint' },
      { label: 'Whitewater', value: 75, module: 'shore-foam' },
      { label: 'Refraction', value: 53, module: 'refraction-window' },
    ],
    load: () => import('./tidepool.js'),
  },
}

export function modulePath(name: string) {
  return name.includes('/') ? name : 'webgpu/' + name
}

/** Override only the controls that help isolate an effect in its code preview. */
export const previewValues: Record<string, Record<number, number>> = {
  'ocean-waves': { 0: 82 },
  'volumetric-clouds': { 1: 56 },
  'sky-optics': { 2: 100 },
  'sun-shafts': { 1: 34, 3: 92 },
  'starfield': { 1: 100 },
  'wind-grass': { 0: 94 },
  'weather-particles': { 2: 100 },
  'ground-mist': { 3: 87 },
  'aerial-perspective': { 1: 65 },
  'fire-particles': { 3: 100 },
  'volumetric-light': { 2: 90 },
  'depth-of-field': { 3: 85 },
  'surface-detail': { 1: 100 },
  'motion-blur': { 3: 94 },
  'solar-eclipse': { 0: 86 },
  'sun-dogs': { 0: 100, 1: 100, 2: 18 },
  'webgl/aurora': { 1: 90 },
  'webgl/moon': { 3: 24 },
  'webgl/rain-rings': { 0: 28, 1: 95, 2: 23 },
  'webgl/wind-foam': { 0: 81, 2: 97 },
  'webgl/sharpen': { 2: 100, 3: 0 },
  'webgl/film-grain': { 3: 92 },
  'webgl/lens-drops': { 0: 96, 1: 18 },
  'webgl/lens-frost': { 0: 10, 1: 96 },
  'webgl/radial-lens': { 1: 24, 2: 100 },
  'webgl/refraction-window': { 0: 76 },
  'webgl/ocean-waves': { 1: 90 },
  'webgl/planar-reflection': { 1: 36, 2: 100 },
  'webgl/rain-impacts': { 1: 100 },
  'webgl/screen-reflections': { 0: 100, 2: 100 },
  'webgl/shore-foam': { 1: 100 },
  'webgl/water-absorption': { 2: 94 },
  'webgl/water-glint': { 3: 100 },
  'webgl/solar-disc': { 0: 100, 1: 0 },
  'webgl/solar-eclipse': { 1: 90 },
  'webgl/autofocus': { 1: 96 },
  'webgl/depth-of-field': { 1: 98 },
  'webgl/auto-exposure': { 2: 76 },
  'webgl/view-depth': { 0: 85, 1: 25 },
  'webgl/motion-blur': { 1: 95, 3: 88 },
  'webgl/signal-tear': { 0: 34, 1: 67 },
  'webgl/ink-print': { 0: 89, 1: 3 },
  'webgl/soap-film': { 1: 94 },
  'webgl/spectral-tunnel': { 0: 88, 1: 24, 2: 63 },
  'webgl/temporal-resolve': { 1: 5, 2: 100 },
  'webgl/depth-normals': { 0: 100, 3: 32 },
  'webgl/terrain-shadows': { 0: 88, 1: 20 },
  'webgl/ground-snow': { 2: 86 },
  'webgl/parallax': { 1: 94 },
  'webgl/tangent-normal': { 2: 90 },
  'webgl/surface-detail': { 3: 96 },
  'webgl/ground-mist': { 0: 96 },
  'webgl/firefly-light': { 0: 38, 2: 98 },
  'webgl/contact-shadows': { 1: 100, 2: 30, 3: 22 },
  'webgl/indirect-light': { 2: 100, 3: 25 },
  'webgl/volumetric-light': { 3: 100 },
  'webgl/lens-ghosts': { 1: 0, 2: 100, 3: 25 },
  'webgl/anamorphic-streak': { 1: 0, 2: 20, 3: 100 },
  'webgl/aerial-perspective': { 0: 90, 2: 28 },
  'webgl/wind-grass': { 1: 96 },
  'webgl/light-shafts': { 0: 24, 2: 100 },
  'webgl/fire-particles': { 1: 100 },
  'webgl/heat-haze': { 2: 100 },
  'webgl/sun-halo': { 1: 12, 3: 100 },
  'sky-veils': { 2: 100 },
  'horizon-haze': { 3: 86 },
  'coast-depth': { 2: 100 },
  'ocean-grid': { 3: 100 },
  'point-lights': { 1: 100 },
  'light-volume': { 1: 28 },
  'shadow-filter': { 2: 22, 3: 100 },
  'terrain-blend': { 1: 58 },
  'tangent-normal': { 0: 80, 3: 100 },
  'color-remap': { 1: 19 },
  'face-markings': { 0: 15, 2: 100 },
  'probe-gloss': { 3: 100 },
  'film-stock': { 0: 77 },
  'color-balance': { 1: 88 },
  'sharpen': { 2: 100, 3: 0 },
  'film-grain': { 3: 97 },
  'lens-drops': { 0: 93, 1: 15 },
  'lens-frost': { 0: 20, 1: 95 },
  'radial-lens': { 2: 95 },
  'solar-disc': { 1: 15, 3: 82 },
  'water-absorption': { 0: 78 },
  'water-glint': { 1: 100 },
  'shore-foam': { 2: 100 },
  'refraction-window': { 3: 93 },
}

export function initial(scene: Scene, focus = '') {
  const overrides = previewValues[focus]
  return scene.dials.map((dial, i) => overrides?.[i] ?? dial.value)
}
