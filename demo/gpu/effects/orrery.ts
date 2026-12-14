import { skyNoiseWgsl } from 'slop3.js/webgpu/sky-veils'
import { side, vault } from './orrery/maze.js'
import { projection, stone } from './orrery/stone.js'
import { cosmos, rings } from './orrery/cosmos.js'
import type { Compose } from './stage.js'

const orrery: Compose = async stage => {
  const labyrinth = vault(), cells = stage.texture({ size: side, format: 'rgba32float' })
  let last = -1
  stage.prepare = values => {
    const reach = 3 + Math.round(values[9] * 13), spill = Math.round(values[10] * 6)
    const key = reach * 8 + spill
    if (last === key) return
    cells.update(labyrinth(reach, spill))
    last = key
  }
  const [haze, maze, stars] = await Promise.all([
    stage.layer(skyNoiseWgsl + cosmos, { depth: 'read' }),
    stage.layer(projection + stone, { depth: 'write', mesh: { vertices: 30, instances: side * side } }),
    stage.layer(projection + rings, { depth: 'read', blend: 'add' }),
  ])
  const layers = [haze(), maze(cells.view), stars()]
  return (width, height) => {
    const depth = stage.target(width, height, 'depth32float')
    return paint => paint('screen', layers, depth)
  }
}

export default orrery
