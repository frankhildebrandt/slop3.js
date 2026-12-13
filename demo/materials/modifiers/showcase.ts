import type { MaterialModifier, TextureSource } from 'slop3.js/materials/modifiers'
import { hexColor } from 'slop3.js/materials/patterns'
import { details } from './nodes.js'
import type { Recipe } from './recipes.js'

function ramp(...stops: [number, string][]): MaterialModifier {
  return { type: 'ramp', stops: stops.map(([at, hex]) => ({ at, color: hexColor('#' + hex) })) }
}

function noise(period: number, seed: number): TextureSource {
  return { type: 'noise', period, seed, octaves: 5, gain: .54 }
}

export const organic = {
  'Weathered rock': {
    source: noise(5, 34),
    modifiers: [
      { type: 'terrace', steps: 7, softness: .43 },
      { type: 'bevel', radius: .012 },
      { ...details.cracks, blend: 'subtract', opacity: .26 },
      { type: 'slopeBlur', radius: .014, strength: 2 },
      { ...details.grain, blend: 'overlay', opacity: .16 },
      ramp([0, '231e1b'], [.31, '514438'], [.43, '977454'], [.61, 'dec298'], [1, '918976']),
      { type: 'curvature', mode: 'cavities', radius: .01, strength: 7, channel: 'occlusion', blend: 'subtract', opacity: .72 },
      { type: 'route', channel: 'roughness', low: .95, high: .4 },
    ],
  },
  'Molten basalt': {
    source: noise(8, 13),
    modifiers: [
      { type: 'levels', low: .15, high: .77 },
      { ...details.cracks, blend: 'subtract', width: .18, jaggedness: .91, opacity: .61 },
      { type: 'warp', period: 8, seed: 27, strength: .07 },
      ramp([0, 'ffb321'], [.07, 'ff4a05'], [.16, '951508'], [.22, '1c1115'], [.6, '292732'], [1, '706367']),
      { type: 'levels', low: .18, high: .03, channel: 'emission' },
      { type: 'surface', roughness: .67, metalness: .09, relief: .67 },
      { ...details.grain, blend: 'overlay', mask: { source: 'height', high: .32 }, opacity: .21 },
    ],
  },
  'Growth rings': {
    source: { type: 'wave', period: 9 },
    modifiers: [
      { type: 'polar', scale: 1, turns: 1, rotation: 0 },
      { type: 'warp', period: 4, seed: 9, strength: .05 },
      { type: 'mix', source: noise(13, 9), amount: .41 },
      { ...details.grain, blend: 'overlay', opacity: .23 },
      ramp([.12, '441b0d'], [.25, '7d391c'], [.29, 'c5763d'], [.64, 'edc485'], [.87, 'ab5b27']),
      { type: 'surface', roughness: .49, metalness: 0, relief: .12 },
    ],
  },
  'Mossy flagstones': {
    source: { type: 'cells', period: 5, seed: 19 },
    modifiers: [
      { type: 'levels', low: .03, high: .32 },
      { type: 'warp', period: 24, strength: .025, seed: 12 },
      { type: 'mix', source: noise(13, 31), amount: .35 },
      ramp([0, '172314'], [.27, '86a53e'], [.37, '434134'], [.69, '676565'], [.89, 'baafa2'], [1, 'ede0c9']),
      { ...details.scatter, blend: 'add', period: 38, radius: .44, opacity: .48, mask: { source: 'height', low: .48, high: .24 } },
      { type: 'surface', roughness: .84, metalness: 0, relief: .52 },
    ],
  },
  'Opal geode': {
    source: { type: 'gradient', axis: 'radial' },
    modifiers: [
      { type: 'warp', period: 7, seed: 13, strength: .16 },
      { type: 'mix', source: noise(16, 19), amount: .17 },
      { type: 'terrace', steps: 11, softness: .68 },
      ramp([.1, '120d26'], [.29, '3b1d69'], [.41, 'aa53cd'], [.5, 'ffcded'], [.6, '553480'],
        [.7, 'c0fdfb'], [.8, '366fa1'], [.9, '232046'], [1, '141632']),
      { type: 'surface', roughness: .23, metalness: .17, relief: .38 },
    ],
  },
  'Desert strata': {
    source: noise(5, 23),
    modifiers: [
      { type: 'mapping', scale: [1, 4], offset: [0, 0], rotation: 0 },
      { type: 'directionalBlur', angle: 0, radius: .08 },
      { type: 'warp', period: 3, seed: 17, strength: .17 },
      { type: 'terrace', steps: 9, softness: .18 },
      ramp([0, '39172c'], [.36, '8b352d'], [.48, 'e47342'], [.6, 'ffcc80'], [1, 'fff0ce']),
      { type: 'surface', roughness: .77, metalness: 0, relief: .62 },
    ],
  },
} satisfies Record<string, Recipe>

export const industrial = {
  'Scratched steel': {
    source: { ...details.grain, period: 180 },
    modifiers: [
      { type: 'directionalBlur', angle: 0, radius: .054 },
      { type: 'levels', low: .24, high: .76 },
      { ...details.scratches, blend: 'subtract', period: 8, spread: .56, width: .045, opacity: .72 },
      ramp([0, '343842'], [.32, '717888'], [.65, 'c0cbd2'], [1, 'f4f2ea']),
      { type: 'surface', roughness: .33, metalness: .83, relief: .18 },
      { type: 'levels', low: .12, high: 0, channel: 'roughness', blend: 'max' },
    ],
  },
  'Oxidized copper': {
    source: noise(5, 14),
    modifiers: [
      { type: 'warp', period: 9, seed: 55, strength: .14 },
      { ...details.grain, blend: 'overlay', opacity: .26 },
      ramp([.11, '201413'], [.42, 'a54920'], [.52, 'e59a59'], [.54, '16383a'], [.63, '36a790'], [.9, 'dae6be']),
      { type: 'surface', roughness: .31, metalness: .9, relief: .29 },
      { type: 'surface', roughness: .84, metalness: .08, relief: 1.3, mask: { source: 'height', low: .15, high: .16 } },
    ],
  },
  'Kiln brick': {
    source: { type: 'bricks', period: 3, stagger: .5, mortar: .11 },
    modifiers: [
      { type: 'bevel', radius: .012 },
      { type: 'warp', period: 21, seed: 9, strength: .012 },
      { type: 'mix', source: noise(12, 71), amount: .38 },
      { ...details.grain, blend: 'overlay', opacity: .26 },
      ramp([0, '797572'], [.34, 'd4c6b2'], [.47, '67352d'], [.72, '822d20'], [.95, 'd27443']),
      { type: 'surface', roughness: .76, metalness: 0, relief: .55 },
    ],
  },
  'Porcelain tiles': {
    source: { type: 'checker', period: 3 },
    modifiers: [
      { type: 'bevel', radius: .008 },
      { type: 'curvature', mode: 'both', radius: .008, strength: 4, channel: 'roughness' },
      ramp([0, '143764'], [.38, '31739e'], [.5, 'deab56'], [.62, 'eed9b7'], [1, 'f5f1e9']),
      { type: 'route', channel: 'height', low: .36, high: .47 },
      { type: 'colorAdjust', hue: -.42, saturation: 1.15, brightness: 0, mask: { source: 'height', low: .42, high: .37 } },
    ],
  },
  'Perforated brass': {
    source: { type: 'cells', period: 10, seed: 25 },
    modifiers: [
      { type: 'levels', low: .39, high: .34, channel: 'alpha' },
      { type: 'levels', low: .44, high: .12 },
      { type: 'bevel', radius: .008 },
      ramp([0, '4a2817'], [.56, 'bb7635'], [1, 'f5c670']),
      { type: 'surface', roughness: .29, metalness: .73, relief: .39 },
    ],
  },
  'Kaleidoscope': {
    source: noise(4, 29),
    modifiers: [
      { type: 'levels', low: .25, high: .7 },
      { type: 'mirror', axis: 'both' },
      { type: 'polar', scale: .8, turns: 4, rotation: 0 },
      { type: 'terrace', steps: 7, softness: .12 },
      ramp([0, '102445'], [.28, '0a6b90'], [.47, '63efe0'], [.54, 'fcce72'], [.71, 'da5645'], [1, '462641']),
      { type: 'surface', roughness: .36, metalness: .1, relief: .15 },
    ],
  },
} satisfies Record<string, Recipe>
