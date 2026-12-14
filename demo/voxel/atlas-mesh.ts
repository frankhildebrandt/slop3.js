import { GreedyFaces } from 'slop3.js/voxel/greedy'
import { sunlit } from '../../examples/voxel-atlas-mesh.js'
import type { DemoContext } from '../context.js'
import type { Point } from '../drawing.js'
import { fitDiagram } from '../core/light-drawing.js'
import { still } from '../still.js'
import { polygon } from '../terrain/drawing.js'

export default function atlas(demo: DemoContext) {
  const brightness = demo.slider('Light', .25, 1, .91, .01), shift = demo.slider('Pattern', 1, 8, 3)
  still(demo, [brightness, shift], (ctx, light, pattern) => {
    fitDiagram(ctx)
    const faces = new GreedyFaces(10)
    for (let x = 0; x < 8; x++) for (let z = 0; z < 8; z++) {
      const h = Math.floor((14 - x - z) / 3)
      for (let y = 0; y <= h; y++) {
        const tile = (y + Math.floor((x + z) / pattern)) % 4
        if (y === h) faces.add([x, y, z], 1, 1, tile)
        if (x === 7 || y * 3 + x + z === 14) faces.add([x, y, z], 0, 1, tile)
        if (z === 7 || y * 3 + x + z === 14) faces.add([x, y, z], 2, 1, tile)
      }
    }
    const quads: Parameters<typeof sunlit>[0] = []
    faces.flush(q => quads.push(q))
    const mesh = sunlit(quads, light)
    const project = (i: number): Point => {
      const [x, y, z] = mesh.positions.subarray(i * 3, i * 3 + 3)
      return [(x - z) * 29, (x + z - 8) * 10 - y * 30 + 72]
    }
    for (let i = 0; i < mesh.tiles.length; i += 4) {
      const tint = mesh.colors.subarray(i * 3, i * 3 + 3)
      polygon(ctx, [i, i + 1, i + 2, i + 3].map(project), 'rgb(' + tint.join(',') + ')')
    }
    demo.stats({ Vertices: mesh.tiles.length, Triangles: mesh.indices.length / 3 })
  })
}
