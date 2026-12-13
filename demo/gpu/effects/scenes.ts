export interface Dial {
  label: string
  value: number
  module?: string
}

export interface Scene {
  title: string
  start: number
  dials: Dial[]
  load(): Promise<{ default: Program }>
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
  return values
}
