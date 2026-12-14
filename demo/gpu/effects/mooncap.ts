import { skyNoiseWgsl } from 'slop3.js/webgpu/sky-veils'
import { grove } from './mooncap/grove.js'
import { mushroom } from './mooncap/mushroom.js'
import { garden, grid } from './mooncap/garden.js'
import { motes } from './mooncap/motes.js'
import type { Compose } from './stage.js'

const mooncap: Compose = async stage => {
  const sample = garden(), patches = stage.texture({ size: grid, format: 'rgba32float' })
  let last = -1
  stage.prepare = values => {
    const density = Math.round(100 * values[8]), pools = Math.round(23 * values[9])
    const key = density * 24 + pools
    if (last === key) return
    patches.update(sample(.07 + .0093 * density, pools))
    last = key
  }
  const [forest, swarm] = await Promise.all([
    stage.layer(skyNoiseWgsl + mushroom + grove),
    stage.layer(motes, { mesh: { vertices: 6, instances: 2 * grid * grid }, blend: 'add' }),
  ])
  const layers = [forest(), swarm(patches.view)]
  return () => paint => paint('screen', layers)
}

export default mooncap
