import { skyNoiseWgsl } from 'slop3.js/webgpu/sky-veils'
import { instanceField } from './vertex-field.js'
import { palms } from './atoll/palms.js'
import { lagoon } from './atoll/lagoon.js'
import { wind } from './atoll/wind.js'
import type { Compose } from './stage.js'

const atoll: Compose = async stage => {
  const { model, instances } = palms()
  const grove = instanceField(stage, model, instances)
  const [sky, trees] = await Promise.all([
    stage.layer(skyNoiseWgsl + lagoon, { depth: 'read' }),
    stage.layer(grove.source + wind, { depth: 'write', mesh: grove.mesh }),
  ])
  const layers = [sky(), trees(grove.view)]
  return (width, height) => {
    const depth = stage.target(width, height, 'depth32float')
    return paint => paint('screen', layers, depth)
  }
}

export default atoll
