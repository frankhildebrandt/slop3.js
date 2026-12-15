import { depthScene, type Compose } from './stage.js'
import { vertexFetch, vertexField } from './vertex-field.js'
import { paint } from './paint.js'
import { banks } from './courier/sky.js'
import { plane } from './courier/plane.js'
import { sunrise } from './courier/sunrise.js'
import { enamel } from './courier/enamel.js'

const courier: Compose = async stage => {
  const clouds = banks(stage)
  const model = plane()
  const { view } = vertexField(stage, model)
  const [sky, subject] = await Promise.all([
    stage.layer(sunrise, { depth: 'read' }),
    stage.layer(vertexFetch + paint + enamel, { depth: 'write', mesh: { vertices: model.length / 8, instances: 1 } }),
  ])
  const layers = [sky(clouds), subject(view)]
  return depthScene(stage, layers)
}

export default courier
