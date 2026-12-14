import { skyNoiseWgsl } from 'slop3.js/webgpu/sky-veils'
import { instanceField } from './vertex-field.js'
import { meadow } from './monarch/meadow.js'
import { hills } from './monarch/hills.js'
import { growth, blades, flowers } from './monarch/growth.js'
import { wings } from './monarch/wings.js'
import type { Compose } from './stage.js'

const monarch: Compose = async stage => {
  const { model, instances } = meadow()
  const grass = instanceField(stage, model, instances)
  const stems = grass.source + growth
  const [sky, patch, bloom, butterfly] = await Promise.all([
    stage.layer(skyNoiseWgsl + hills, { depth: 'read' }),
    stage.layer(stems + blades, { depth: 'write', mesh: grass.mesh }),
    stage.layer(stems + flowers, { depth: 'write', mesh: { vertices: 6, instances: Math.floor(grass.mesh.instances / 14) } }),
    stage.layer(wings, { depth: 'read', blend: 'alpha' }),
  ])
  const layers = [sky(), patch(grass.view), bloom(grass.view), butterfly()]
  return (width, height) => {
    const depth = stage.target(width, height, 'depth32float')
    return paint => paint('screen', layers, depth)
  }
}

export default monarch
