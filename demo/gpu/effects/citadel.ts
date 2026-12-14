import { skyNoiseWgsl } from 'slop3.js/webgpu/sky-veils'
import { vertexField, vertexFetch } from './vertex-field.js'
import { fortress } from './citadel/fortress.js'
import { masonry } from './citadel/masonry.js'
import { sunset } from './citadel/sunset.js'
import type { Compose } from './stage.js'

const citadel: Compose = async stage => {
  const { corners } = fortress()
  const wall = vertexField(stage, corners)
  const [sky, blocks] = await Promise.all([
    stage.layer(skyNoiseWgsl + sunset, { depth: 'read' }),
    stage.layer(vertexFetch + masonry, { depth: 'write', mesh: { vertices: corners.length / 8, instances: 1 } }),
  ])
  const layers = [sky(), blocks(wall.view)]
  return (width, height) => {
    const depth = stage.target(width, height, 'depth32float')
    return paint => paint('screen', layers, depth)
  }
}

export default citadel
