import { skyNoiseWgsl } from 'slop3.js/webgpu/sky-veils'
import type { Compose } from './stage.js'
import { vertexFetch, vertexField } from './vertex-field.js'
import { forest } from './sunstag/forest.js'
import { motion, animate } from './sunstag/pose.js'
import { stag } from './sunstag/sculpt.js'

const sunstag: Compose = async stage => {
  const { view, mesh } = vertexField(stage, stag())
  const [sky, deer] = await Promise.all([
    stage.layer(skyNoiseWgsl + forest, { depth: 'read' }),
    stage.layer(vertexFetch + animate, { depth: 'write', mesh }),
  ])
  const layers = [sky(), deer(view, motion(stage))]
  return (width, height) => {
    const depth = stage.target(width, height, 'depth32float')
    return paint => paint('screen', layers, depth)
  }
}

export default sunstag
