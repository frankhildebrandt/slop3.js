import { skyNoiseWgsl } from 'slop3.js/webgpu/sky-veils'
import type { Compose } from './stage.js'
import { vertexFetch, vertexField } from './vertex-field.js'
import { hull } from './aether/hull.js'
import { enamel } from './aether/enamel.js'
import { islands } from './aether/islands.js'

const clipper: Compose = async stage => {
  const { view, mesh } = vertexField(stage, hull())
  const [clouds, ship] = await Promise.all([
    stage.layer(skyNoiseWgsl + islands, { depth: 'read' }),
    stage.layer(vertexFetch + enamel, { depth: 'write', mesh }),
  ])
  const layers = [clouds(), ship(view)]
  return (width, height) => {
    const depth = stage.target(width, height, 'depth32float')
    return paint => paint('screen', layers, depth)
  }
}

export default clipper
