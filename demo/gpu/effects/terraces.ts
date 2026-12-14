import { skyNoiseWgsl } from 'slop3.js/webgpu/sky-veils'
import { paint, type Compose } from './stage.js'
import { perspective } from './perspective.js'
import { maps } from './terraces/terrain.js'
import { atlas, parchment } from './terraces/map.js'
import { blocks } from './terraces/tile.js'
import { grove } from './terraces/grove.js'

const terraces: Compose = async stage => {
  const base = perspective + atlas
  const [back, land, trees] = await Promise.all([
    stage.layer(skyNoiseWgsl + parchment, { depth: 'read' }),
    stage.layer(base + blocks, { depth: 'write', mesh: { vertices: 30, instances: 2 * 64 * 64 } }),
    stage.layer(base + grove, { depth: 'write', mesh: { vertices: 45, instances: 32 * 32 } }),
  ])
  const { heights, colors, edge, blocks: tiles } = maps(stage)
  const layers = [back(), land(heights, colors, edge, tiles, stage.linear), trees(heights, edge)]
  return (w, h) => {
    const depth = stage.target(w, h, 'depth32float')
    return (encoder, output) => paint(encoder, output, layers, depth)
  }
}

export default terraces
