import { meadow } from '../../examples/voxel-scatter.js'
import type { DemoContext } from '../context.js'
import { fitDiagram, glow } from '../core/light-drawing.js'
import { stroke } from '../core/route-drawing.js'
import { still } from '../still.js'

function sample(x: number, z: number, lane: number) {
  const v = Math.sin(42.3 * x + 71.4 * z + 12.37 * lane) * 43758.54
  return v - Math.floor(v)
}

export default function scatterDemo(demo: DemoContext) {
  const density = demo.slider('Density %', 0, 100, 78), jitter = demo.slider('Jitter %', 0, 100, 65)
  const size = 64, grid = 16
  const data = new Float32Array(size * size * 4)
  for (let i = 0; i < size * size; i++) {
    const x = (i % size) / 7, z = Math.floor(i / size) / 6
    const y = 3 + 2 * Math.sin(x + 1.6 * Math.sin(z)) + Math.cos(z * .8 + x * .6)
    data[i * 4] = y
    data[i * 4 + 1] = Math.max(0, y - 1) / 5
  }
  still(demo, [density, jitter], (ctx, percent, noise) => {
    fitDiagram(ctx)
    const { active } = meadow(data, size, grid, noise / 100, percent / 100, sample)
    const project = (x: number, y: number, z: number) => [(x - 32) * 8.6, (z - 32) * 4.2 - (y - 3) * 15] as const
    for (let z = 0; z < size; z++) {
      const points = Array.from({ length: size }, (_, x) => project(x, data[(x + z * size) * 4], z))
      stroke(ctx, points, 5, '#0c1c37')
      stroke(ctx, points, 1.6, '#327d96')
    }
    for (let i = 0; i < grid * grid * 8; i += 8) {
      const value = data[i + 7]
      if (value) glow(ctx, project(data[i + 2], data[i + 3], data[i + 6]), 12 + value * 15, '#b9ff63')
    }
    demo.stats({ Sites: grid ** 2, Active: active, Jitter: noise + '%' })
  })
}
