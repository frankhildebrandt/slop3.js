import { skyNoiseWgsl } from 'slop3.js/webgpu/sky-veils'
import { depthScene, type Compose } from './stage.js'
import { vertexFetch, vertexField } from './vertex-field.js'
import { paint } from './paint.js'
import { ocean } from './breach/sea.js'
import { humpback } from './breach/whale.js'
import { horizon } from './breach/horizon.js'
import { swell } from './breach/swell.js'
import { leap } from './breach/leap.js'
import { spray } from './breach/spray.js'

const breach: Compose = async stage => {
  const sea = vertexField(stage, ocean(stage))
  const model = humpback()
  const { view } = vertexField(stage, model)
  const [sky, water, subject, drops] = await Promise.all([
    stage.layer(skyNoiseWgsl + horizon, { depth: 'read' }),
    stage.layer(vertexFetch + skyNoiseWgsl + swell, { depth: 'write', mesh: sea.mesh }),
    stage.layer(vertexFetch + paint + leap, { depth: 'write', mesh: { vertices: model.length / 8, instances: 1 } }),
    stage.layer(spray, { depth: 'read', mesh: { vertices: 3, instances: 1374 }, blend: 'alpha' }),
  ])
  const layers = [sky(), water(sea.view), subject(view), drops()]
  return depthScene(stage, layers)
}

export default breach
