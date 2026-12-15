import { skyNoiseWgsl } from 'slop3.js/webgpu/sky-veils'
import { depthScene, type Compose } from './stage.js'
import { vertexFetch, vertexField } from './vertex-field.js'
import { paint } from './paint.js'
import { count, flight } from './lamplight/flight.js'
import { sparks } from './lamplight/sparks.js'
import { lantern, moth } from './lamplight/lamp.js'
import { clearing } from './lamplight/clearing.js'
import { brass } from './lamplight/brass.js'
import { wings } from './lamplight/wings.js'
import { ember } from './lamplight/ember.js'

const lamplight: Compose = async stage => {
  const lights = flight(stage), motes = sparks(stage)
  const body = lantern(), insect = moth()
  const lamp = vertexField(stage, body), wing = vertexField(stage, insect)
  const [sky, subject, swarm, flecks] = await Promise.all([
    stage.layer(skyNoiseWgsl + clearing, { depth: 'read' }),
    stage.layer(vertexFetch + paint + brass, { depth: 'write', mesh: { vertices: body.length / 8, instances: 1 } }),
    stage.layer(vertexFetch + paint + wings, { depth: 'write', mesh: { vertices: insect.length / 8, instances: count } }),
    stage.layer(motes.source + ember, { depth: 'read', mesh: motes.mesh, blend: 'add' }),
  ])
  const layers = [sky(), subject(lamp.view, lights), swarm(wing.view, lights), flecks(motes.view)]
  return depthScene(stage, layers)
}

export default lamplight
