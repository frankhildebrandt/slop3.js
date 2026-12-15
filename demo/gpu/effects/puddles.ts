import { depthScene, type Compose } from './stage.js'
import { vertexFetch, vertexField } from './vertex-field.js'
import { paint } from './paint.js'
import { coat } from './puddles/coat.js'
import { alley } from './puddles/alley.js'
import { duck } from './puddles/duck.js'
import { street, drops } from './puddles/rain.js'
import { streak } from './puddles/streak.js'

const puddles: Compose = async stage => {
  const road = street(stage), rain = drops(stage)
  const model = duck()
  const { view } = vertexField(stage, model)
  const [sky, subject, shower] = await Promise.all([
    stage.layer(alley, { depth: 'read' }),
    stage.layer(vertexFetch + paint + coat, { depth: 'write', mesh: { vertices: model.length / 8, instances: 2 } }),
    stage.layer(rain.source + streak, { depth: 'read', mesh: rain.mesh, blend: 'alpha' }),
  ])
  const layers = [sky(road), subject(view), shower(rain.view)]
  return depthScene(stage, layers)
}

export default puddles
