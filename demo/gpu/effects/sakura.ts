import { skyNoiseWgsl } from 'slop3.js/webgpu/sky-veils'
import { field } from './field-texture.js'
import { vertexFetch, vertexField } from './vertex-field.js'
import { cherry, petals } from './sakura/cherry.js'
import { dawn } from './sakura/dawn.js'
import { island } from './sakura/island.js'
import { peak } from './sakura/peak.js'
import type { Compose } from './stage.js'

const sakura: Compose = async stage => {
  const { pixels, size, vertices } = island()
  const terrain = field(stage, size, 'rgba32float').update(pixels)
  const canopy = vertexField(stage, cherry())
  const [sky, mountain, tree] = await Promise.all([
    stage.layer(skyNoiseWgsl + dawn, { depth: 'read' }),
    stage.layer(vertexFetch + skyNoiseWgsl + peak, { depth: 'write', mesh: { vertices, instances: 2 } }),
    stage.layer(vertexFetch + petals, {
      depth: 'read', blend: 'alpha', mesh: { vertices: 6, instances: canopy.mesh.vertices / 2 },
    }),
  ])
  const layers = [sky(), mountain(terrain), tree(canopy.view)]
  return (width, height) => {
    const depth = stage.target(width, height, 'depth32float')
    return paint => paint('screen', layers, depth)
  }
}

export default sakura
