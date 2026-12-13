import type { BlendMode, MaterialChannel, MaterialModifier } from 'slop3.js/materials/modifiers'
import { choice, slider } from './fields.js'
import { pattern, sources } from './nodes.js'
import { patternFields } from './patterns.js'

export const channels = {
  height: 'Height', color: 'Color', roughness: 'Roughness', metalness: 'Metalness',
  occlusion: 'Occlusion', alpha: 'Alpha', emission: 'Emission',
} satisfies Record<MaterialChannel, string>

const modes = {
  normal: 'Normal', multiply: 'Multiply', screen: 'Screen', overlay: 'Overlay', add: 'Add', subtract: 'Subtract',
  min: 'Minimum', max: 'Maximum',
} satisfies Record<BlendMode, string>

export function routing(panel: HTMLElement, node: MaterialModifier, changed: () => void) {
  switch (node.type) {
    case 'levels': case 'terrace': case 'route': case 'bevel': case 'slopeBlur':
    case 'directionalBlur': case 'curvature': case 'ramp':
      panel.append(choice('Input', { ...channels, color: 'Color luma' }, node.input ?? 'height', key => {
        node.input = key
        changed()
      }))
  }
  switch (node.type) {
    case 'ramp': case 'surface': case 'colorAdjust': return
    case 'mapping': case 'mirror': case 'polar': case 'warp':
      panel.append(choice('Output', { all: 'All channels', ...channels }, node.channel ?? 'all', key => {
        if (key === 'all') delete node.channel
        else node.channel = key
        changed()
      }))
      return
    default:
      panel.append(choice('Output', channels, node.channel ?? 'height', key => {
        node.channel = key
        changed()
      }))
  }
}

function masks(panel: HTMLElement, node: MaterialModifier, changed: () => void) {
  const current = node.mask?.source
  const selected = typeof current === 'string' ? current : current?.type ?? 'none'
  const options = { none: 'None', ...channels, ...sources }
  panel.replaceChildren(choice('Mask', options, selected, key => {
    if (key === 'none') delete node.mask
    else {
      const source = key in channels ? key as MaterialChannel : pattern(key as keyof typeof sources)
      node.mask = { source }
    }
    masks(panel, node, changed)
    panel.scrollIntoView({ block: 'nearest' })
    changed()
  }))
  const mask = node.mask
  if (!mask) return
  if (typeof mask.source !== 'string') patternFields(panel, mask.source, changed)
  panel.append(
    slider('Mask start', mask.low ?? 0, low => { mask.low = low }),
    slider('Mask end', mask.high ?? 1, high => { mask.high = high }),
    'Swap the limits to invert the mask.',
  )
}

export function modulation(panel: HTMLElement, node: MaterialModifier, changed: () => void) {
  const details = document.createElement('details')
  const title = document.createElement('summary')
  title.textContent = 'Blending & mask'
  details.ontoggle = () => {
    if (details.open) details.scrollIntoView({ block: 'nearest' })
  }
  const mask = document.createElement('div')
  mask.className = 'mask-fields'
  masks(mask, node, changed)
  const blend = choice('Blend mode', modes, node.blend ?? 'normal', key => {
    node.blend = key
    changed()
  })
  details.append(title, blend)
  if (node.type !== 'mix') details.append(slider('Opacity', node.opacity ?? 1, value => { node.opacity = value }))
  details.append(mask)
  panel.append(details)
}
