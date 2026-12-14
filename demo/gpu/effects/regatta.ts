import { field } from './field-texture.js'
import { perspective } from './perspective.js'
import { paint, type Compose } from './stage.js'
import { navigate, course } from './regatta/navigation.js'
import { cove } from './regatta/cove.js'
import { sea, chart } from './regatta/sea.js'
import { fleet, boatVertices } from './regatta/fleet.js'

const regatta: Compose = async stage => {
  const base = perspective + course
  const [sky, water, boats] = await Promise.all([
    stage.layer(base + cove, { depth: 'read' }),
    stage.layer(base + sea, { depth: 'write', mesh: { vertices: 98 * 98 * 6, instances: 1 } }),
    stage.layer(base + fleet, { depth: 'write', mesh: { vertices: boatVertices, instances: 5 } }),
  ])
  const navigation = navigate(stage)
  const reef = field(stage, 128, 'r8unorm').update(chart())
  const layers = [sky(navigation), water(navigation, reef, stage.linear), boats(navigation)]
  return (w, h) => {
    const depth = stage.target(w, h, 'depth32float')
    return (encoder, output) => paint(encoder, output, layers, depth)
  }
}

export default regatta
