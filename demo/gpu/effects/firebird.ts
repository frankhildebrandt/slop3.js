import { skyNoiseWgsl } from 'slop3.js/webgpu/sky-veils'
import type { Compose } from './stage.js'
import { vertexFetch, vertexField } from './vertex-field.js'
import { eclipse } from './firebird/eclipse.js'
import { flight } from './firebird/flight.js'
import { glow } from './firebird/glow.js'
import { phoenix } from './firebird/plumage.js'
import { sparks } from './firebird/sparks.js'

const firebird: Compose = async stage => {
  const bird = vertexField(stage, phoenix())
  const embers = sparks(stage)
  const [sky, body, flare] = await Promise.all([
    stage.layer(skyNoiseWgsl + eclipse, { depth: 'read' }),
    stage.layer(vertexFetch + flight, { depth: 'write', mesh: bird.mesh }),
    stage.layer(vertexFetch + glow, { depth: 'read', mesh: embers.mesh, blend: 'add' }),
  ])
  const layers = [sky(), body(bird.view), flare(embers.view, embers.motion)]
  return (width, height) => {
    const depth = stage.target(width, height, 'depth32float')
    return paint => paint('screen', layers, depth)
  }
}

export default firebird
