import type { Compose } from './stage.js'
import { vertexFetch, vertexField } from './vertex-field.js'
import { brass, mount } from './filigree/brass.js'
import { night } from './filigree/night.js'
import { panel } from './filigree/panel.js'

const filigree: Compose = async stage => {
  const { view, mesh } = vertexField(stage, panel(), 8)
  const [garden, lamp] = await Promise.all([
    stage.layer(mount + night, { depth: 'read' }),
    stage.layer(mount + vertexFetch + brass, { depth: 'write', mesh }),
  ])
  const layers = [garden(), lamp(view)]
  return (width, height) => {
    const depth = stage.target(width, height, 'depth32float')
    return paint => paint('screen', layers, depth)
  }
}

export default filigree
