import type { Compose } from './stage.js'

export interface Dial {
  label: string
  value: number
  module?: string
}

export interface Scene {
  title: string
  start: number
  dials: Dial[]
  history?: boolean
  load(): Promise<{ default: Program | Compose }>
}

export interface Program {
  fragment: string
  texture?: (device: GPUDevice) => GPUTexture
  post?: string
}

export const scenes: Record<string, Scene> = {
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
}

export function initial(scene: Scene, focus = '') {
  const values = scene.dials.map(dial => dial.value)
  if (focus === 'ocean-waves') values[0] = 82
  if (focus === 'volumetric-clouds') values[1] = 56
  if (focus === 'sky-optics') values[2] = 100
  if (focus === 'sun-shafts') {
    values[1] = 34
    values[3] = 92
  }
  if (focus === 'starfield') values[1] = 100
  if (focus === 'wind-grass') values[0] = 94
  if (focus === 'weather-particles') values[2] = 100
  if (focus === 'ground-mist') values[3] = 87
  if (focus === 'aerial-perspective') values[1] = 65
  if (focus === 'fire-particles') values[3] = 100
  if (focus === 'volumetric-light') values[2] = 90
  if (focus === 'depth-of-field') values[3] = 85
  if (focus === 'surface-detail') values[1] = 100
  if (focus === 'motion-blur') values[3] = 94
  return values
}
