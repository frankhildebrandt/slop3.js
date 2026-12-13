import type { MaterialModifier } from 'slop3.js/materials/modifiers'
import { angle, choice, slider } from './fields.js'
import { frequency, patternFields, sourceFields } from './patterns.js'
import { rampEditor } from './ramp.js'
import { modulation, routing } from './routing.js'

export function parameters(panel: HTMLElement, node: MaterialModifier, changed: () => void) {
  if ('radius' in node && node.type !== 'scatter') {
    panel.append(slider('Radius', node.radius, n => { node.radius = n }, 0, .08, .001))
  }
  switch (node.type) {
    case 'mapping':
      panel.append(
        slider('Scale U', node.scale[0], u => { node.scale = [u, node.scale[1]] }, 1, 8, 1),
        slider('Scale V', node.scale[1], v => { node.scale = [node.scale[0], v] }, 1, 8, 1),
        slider('Offset U', node.offset[0], u => { node.offset = [u, node.offset[1]] }),
        slider('Offset V', node.offset[1], v => { node.offset = [node.offset[0], v] }),
        angle('Angle', node.rotation, a => { node.rotation = a }),
        'Use multiples of 90° to preserve tiling.',
      )
      break
    case 'mirror':
      panel.append(choice('Axis', { u: 'Horizontal', v: 'Vertical', both: 'Both' }, node.axis, axis => {
        node.axis = axis
        changed()
      }))
      break
    case 'polar':
      panel.append(
        slider('Scale', node.scale, n => { node.scale = n }, .1, 6, .05),
        slider('Turns', node.turns, n => { node.turns = n }, 0, 12, 1),
        angle('Rotation', node.rotation, a => { node.rotation = a }),
        'Polar mapping can create seams. Check the tiled view.',
      )
      break
    case 'mix':
      panel.append(slider('Amount', node.amount, value => { node.amount = value }))
      sourceFields(panel, node.source, source => {
        node.source = source
        panel.replaceChildren()
        parameters(panel, node, changed)
        changed()
      }, changed)
      break
    case 'warp':
      frequency(panel, node)
      panel.append(slider('Strength', node.strength, value => { node.strength = value }, 0, .8, .001))
      break
    case 'levels': case 'route':
      panel.append(
        slider(node.type === 'levels' ? 'Black point' : 'Output min', node.low, n => { node.low = n }),
        slider(node.type === 'levels' ? 'White point' : 'Output max', node.high, n => { node.high = n }),
      )
      break
    case 'terrace':
      panel.append(
        slider('Steps', node.steps, n => { node.steps = n }, 2, 32, 1),
        slider('Softness', node.softness, n => { node.softness = n }),
      )
      break
    case 'directionalBlur':
      panel.append(angle('Angle', node.angle, a => { node.angle = a }))
      break
    case 'slopeBlur': case 'curvature':
      panel.append(slider('Strength', node.strength, n => { node.strength = n }, 0, 16, .1))
      if (node.type === 'curvature') {
        panel.append(choice('Detect', { edges: 'Edges', cavities: 'Cavities', both: 'Both' }, node.mode, mode => {
          node.mode = mode
          changed()
        }))
      }
      break
    case 'cracks': case 'grain': case 'scatter': case 'scratches': patternFields(panel, node, changed); break
    case 'ramp': {
      const ramp = document.createElement('div')
      ramp.className = 'ramp-fields'
      rampEditor(ramp, node, changed)
      panel.append(ramp)
      break
    }
    case 'colorAdjust':
      panel.append(
        angle('Hue', node.hue, n => { node.hue = n }),
        slider('Saturation', node.saturation, n => { node.saturation = n }, 0, 3),
        slider('Brightness', node.brightness, n => { node.brightness = n }, -1, 1),
      )
      break
    case 'surface':
      panel.append(
        slider('Roughness', node.roughness, value => { node.roughness = value }),
        slider('Metalness', node.metalness, value => { node.metalness = value }),
        slider('Relief', node.relief, value => { node.relief = value }, 0, 2),
      )
  }
  routing(panel, node, changed)
  modulation(panel, node, changed)
}
