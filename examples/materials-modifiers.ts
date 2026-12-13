import { bakeMaterial } from 'slop3.js/materials'
import { materialChain, type MaterialModifier, type TextureSource } from 'slop3.js/materials/modifiers'

export const source: TextureSource = { type: 'noise', period: 4, seed: 17, octaves: 6, gain: .46 }
export const modifiers: MaterialModifier[] = [
  { type: 'warp', period: 4, seed: 48, strength: .28 },
  { type: 'levels', low: .24, high: .78 },
  { type: 'ramp', stops: [
    { at: 0, color: [8, 17, 47] },
    { at: .26, color: [13, 55, 105] },
    { at: .38, color: [51, 160, 181] },
    { at: .43, color: [202, 241, 231] },
    { at: .47, color: [21, 86, 128] },
    { at: .6, color: [9, 30, 66] },
    { at: .63, color: [241, 179, 88] },
    { at: .67, color: [244, 235, 203] },
    { at: .74, color: [54, 150, 169] },
    { at: 1, color: [9, 36, 83] },
  ] },
  { type: 'surface', roughness: .28, metalness: .18, relief: .36 },
]

/** Read the full height range for color before reducing the relief for polished stone. */
export function blueAgate(width = 384) {
  const sample = materialChain(source, modifiers, { resolution: width })
  return bakeMaterial(sample, {
    width, maps: ['color', 'height', 'normal', 'orm', 'roughness', 'metalness', 'occlusion', 'alpha', 'emissive'],
  })
}
