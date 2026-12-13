import type { TextureSource } from 'slop3.js/materials/modifiers'
import { angle, choice, slider } from './fields.js'
import { pattern, sources } from './nodes.js'

export function frequency(panel: HTMLElement, node: { period: number; seed?: number }, max = 36) {
  panel.append(slider('Frequency', node.period, value => { node.period = value }, 1, max, 1))
  if (node.seed !== undefined) panel.append(slider('Seed', node.seed, value => { node.seed = value }, 0, 99, 1))
}

/** Pattern settings are shared by the source, modifiers and their masks. */
export function patternFields(panel: HTMLElement, node: TextureSource, changed: () => void) {
  if ('period' in node) frequency(panel, node, node.type === 'grain' ? 384 : 48)
  switch (node.type) {
    case 'noise':
      panel.append(
        slider('Octaves', node.octaves, value => { node.octaves = value }, 1, 9, 1),
        slider('Gain', node.gain, value => { node.gain = value }),
      )
      break
    case 'bricks':
      panel.append(
        slider('Mortar', node.mortar, value => { node.mortar = value }),
        slider('Stagger', node.stagger, value => { node.stagger = value }),
      )
      break
    case 'gradient':
      panel.append(choice('Direction', { u: 'Horizontal', v: 'Vertical', radial: 'Radial' }, node.axis, axis => {
        node.axis = axis
        changed()
      }))
      break
    case 'constant':
      panel.append(slider('Value', node.value, value => { node.value = value }))
      break
    case 'cracks':
      panel.append(
        slider('Width', node.width, w => { node.width = w }, 0, 1, .005),
        slider('Jaggedness', node.jaggedness, n => { node.jaggedness = n }),
      )
      break
    case 'scratches':
      panel.append(
        slider('Width', node.width, w => { node.width = w }, 0, 1, .005),
        slider('Length', node.length, n => { node.length = n }),
        angle('Angle', node.angle, a => { node.angle = a }),
        slider('Spread', node.spread, n => { node.spread = n }),
      )
      break
    case 'scatter':
      panel.append(
        slider('Radius', node.radius, n => { node.radius = n }),
        slider('Variation', node.variation, n => { node.variation = n }),
        slider('Density', node.density, n => { node.density = n }),
      )
  }
}

export function sourceFields(panel: HTMLElement, source: TextureSource, replace: (node: TextureSource) => void,
  changed: () => void) {
  panel.append(choice('Pattern', sources, source.type, type => replace(pattern(type))))
  patternFields(panel, source, changed)
}
