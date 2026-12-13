import type { MaterialModifier, TextureSource } from 'slop3.js/materials/modifiers'
import { modifiers, source } from '../../../examples/materials-modifiers.js'
import { pattern } from './nodes.js'
import { organic, industrial } from './showcase.js'

export interface Recipe {
  source: TextureSource
  modifiers: MaterialModifier[]
}

export const recipes = {
  'Blue agate': { source, modifiers },
  'Gilded ceramic': {
    source: pattern('cells'),
    modifiers: [
      { type: 'mix', source: { type: 'noise', period: 19, seed: 28, octaves: 5, gain: .6 }, amount: .12 },
      { type: 'warp', period: 7, seed: 26, strength: .04 },
      { type: 'ramp', stops: [
        { at: 0, color: [76, 42, 18] }, { at: .09, color: [246, 185, 90] },
        { at: .13, color: [65, 32, 19] }, { at: .17, color: [3, 52, 58] },
        { at: .34, color: [15, 104, 101] }, { at: 1, color: [94, 207, 186] },
      ] },
      { type: 'surface', roughness: .19, metalness: .32, relief: .8 },
      { type: 'levels', channel: 'metalness', low: .12, high: .07 },
    ],
  },
  Tigerwood: {
    source: pattern('wave'),
    modifiers: [
      { type: 'warp', period: 3, seed: 42, strength: .17 },
      { type: 'mix', source: { type: 'noise', period: 32, seed: 3, octaves: 4, gain: .58 }, amount: .38 },
      { type: 'mapping', scale: [2, 1], offset: [0, 0], rotation: 0 },
      { type: 'ramp', stops: [
        { at: .12, color: [42, 15, 9] }, { at: .26, color: [99, 39, 15] },
        { at: .39, color: [211, 113, 39] }, { at: .7, color: [147, 56, 20] }, { at: .92, color: [64, 18, 9] },
      ] },
      { type: 'surface', roughness: .42, metalness: .06, relief: .2 },
    ],
  },
  ...organic,
  ...industrial,
  'From scratch': { source: pattern('noise'), modifiers: [] },
} satisfies Record<string, Recipe>

/** Keep RGB triples on one line and give each gradient stop a separate line. */
function literal(value: unknown, indent = '  '): string {
  const inner = indent + '  '
  if (Array.isArray(value)) {
    if (typeof value[0] === 'object') {
      const rows = value.map(item => inner + literal(item, inner) + ',')
      return '[\n' + rows.join('\n') + '\n' + indent + ']'
    }
    return '[' + value.join(', ') + ']'
  }
  if (value && typeof value === 'object') {
    const fields = Object.entries(value).map(([key, item]) => key + ': ' + literal(item, inner))
    const line = '{ ' + fields.join(', ') + ' }'
    if (line.length + indent.length <= 96) return line
    return '{\n' + fields.map(field => inner + field + ',').join('\n') + '\n' + indent + '}'
  }
  return JSON.stringify(value)
}

/** Keep the edited recipe directly runnable in the example dialog. */
export function example({ source, modifiers }: Recipe, width: number) {
  const rows = modifiers.map(node => '  ' + literal(node) + ',')
  return `import { bakeMaterial } from 'slop3.js/materials'
import { materialChain } from 'slop3.js/materials/modifiers'

const width = ${width}
const sample = materialChain(${literal(source)}, [
${rows.join('\n')}
], { resolution: width })

export const maps = bakeMaterial(sample, {
  width, maps: ['color', 'height', 'normal', 'orm', 'roughness', 'metalness', 'occlusion', 'alpha', 'emissive'],
})
`
}
