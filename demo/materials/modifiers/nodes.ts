import type { MaterialModifier, TextureSource } from 'slop3.js/materials/modifiers'

export const sources = {
  noise: 'Fractal noise', cells: 'Cells', wave: 'Wave', gradient: 'Gradient', constant: 'Constant',
  checker: 'Checker', bricks: 'Bricks', cracks: 'Cracks', scratches: 'Scratches', scatter: 'Scatter', grain: 'Grain',
} satisfies Record<TextureSource['type'], string>

export const names = {
  mapping: 'Mapping', warp: 'Warp', mirror: 'Mirror', polar: 'Polar coordinates',
  mix: 'Mix', route: 'Route channel', levels: 'Levels', terrace: 'Terrace', bevel: 'Bevel',
  slopeBlur: 'Slope blur', directionalBlur: 'Directional blur', curvature: 'Curvature',
  cracks: 'Cracks', scratches: 'Scratches', grain: 'Grain', scatter: 'Scatter',
  ramp: 'Color ramp', colorAdjust: 'Color adjust', surface: 'Surface',
} satisfies Record<MaterialModifier['type'], string>

export const details = {
  cracks: { type: 'cracks', period: 6, seed: 23, width: .065, jaggedness: .5 },
  scratches: { type: 'scratches', period: 14, seed: 38, length: .95, width: .075, angle: -.35, spread: .13 },
  grain: { type: 'grain', period: 144, seed: 57 },
  scatter: { type: 'scatter', period: 17, seed: 26, radius: .28, variation: .65, density: .72 },
} as const

export function pattern(type: TextureSource['type']): TextureSource {
  switch (type) {
    case 'noise': return { type, period: 6, seed: 7, octaves: 5, gain: .5 }
    case 'cells': return { type, period: 8, seed: 12 }
    case 'wave': return { type, period: 7 }
    case 'bricks': return { type, period: 4, mortar: .1, stagger: .5 }
    case 'checker': return { type, period: 4 }
    case 'constant': return { type, value: .5 }
    case 'gradient': return { type, axis: 'radial' }
    default: return { ...details[type] }
  }
}

export function modifier(type: MaterialModifier['type']): MaterialModifier {
  switch (type) {
    case 'mapping': return { type, scale: [2, 1], offset: [0, 0], rotation: 0 }
    case 'warp': return { type, period: 4, seed: 21, strength: .18 }
    case 'mirror': return { type, axis: 'u' }
    case 'polar': return { type, scale: 1, turns: 1, rotation: 0 }
    case 'mix': return { type, amount: .4, source: pattern('cells') }
    case 'route': return { type, input: 'height', channel: 'roughness', low: .9, high: .15 }
    case 'levels': return { type, low: .2, high: .8 }
    case 'terrace': return { type, steps: 6, softness: .18 }
    case 'bevel': return { type, radius: .012 }
    case 'slopeBlur': return { type, radius: .014, strength: 2 }
    case 'directionalBlur': return { type, radius: .025, angle: 0 }
    case 'curvature': return { type, radius: .009, strength: 4, mode: 'edges' }
    case 'cracks': case 'scratches': return { ...details[type], blend: 'subtract', opacity: .5 }
    case 'scatter': return { ...details[type], blend: 'add', opacity: .4 }
    case 'grain': return { ...details[type], blend: 'overlay', opacity: .32 }
    case 'ramp': return { type, stops: [
      { at: 0, color: [28, 16, 66] }, { at: .5, color: [194, 56, 84] }, { at: 1, color: [255, 208, 104] },
    ] }
    case 'colorAdjust': return { type, hue: Math.PI / 6, saturation: 1, brightness: 0 }
    case 'surface': return { type, roughness: .32, metalness: .24, relief: .48 }
  }
}
