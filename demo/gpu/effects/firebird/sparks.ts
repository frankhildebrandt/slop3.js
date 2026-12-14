import { ParticlePool, type Particle } from 'slop3.js/animation/particles'
import { billboardQuads } from 'slop3.js/geometry/billboards'
import type { Inputs } from '../stage.js'
import { field } from '../field-texture.js'
import { vertexField } from '../vertex-field.js'

const side = 16, count = side ** 2, lifetime = 4
interface Spark extends Particle { index: number }

/** Resume from absolute time after a seek. During playback only retired slots need a new launch. */
export function sparks<R>(stage: Inputs<R>) {
  const quads = billboardQuads(count, i => (i * .618034 + .27) % 1)
  const pool = new ParticlePool<Spark>(count, 0)
  const slots = Array.from({ length: count }, (_, index): Spark => ({
    position: [0, 0, 0], velocity: [0, 0, 0], age: lifetime, lifetime, index,
  }))
  const packed: number[] = []
  for (const i of quads.indices) {
    packed.push(quads.corners[2*i], quads.corners[2*i+1], quads.phases[2*i+1], Math.floor(i / 4))
  }
  const quadsView = vertexField(stage, packed)
  const data = new Float32Array(count * 4)
  const cloud = field(stage, side, 'rgba32float')
  let last = -Infinity
  stage.prepare = (_, now) => {
    const dt = now - last
    const seek = dt < 0 || dt > .25
    if (seek) pool.clear()
    else pool.update(dt)
    for (const particle of slots) {
      const { position, velocity, index } = particle
      if (seek || particle.age >= lifetime) {
        const seed = quads.phases[index * 8 + 1]
        const age = seek ? now + lifetime * quads.phases[index * 8] : particle.age
        particle.age = ((age % lifetime) + lifetime) % lifetime
        velocity[0] = (seed - .5) * .265
        velocity[1] = .268
        position[0] = (seed - .5) * .46 + particle.age * velocity[0]
        position[1] = -.539 + particle.age * velocity[1]
        pool.add(particle)
      }
      data[4*index] = position[0]
      data[4*index+1] = position[1]
      data[4*index+2] = particle.age
      data[4*index+3] = Math.sin(97.67*index)
    }
    cloud.update(data)
    last = now
  }
  return { ...quadsView, motion: cloud.view }
}
