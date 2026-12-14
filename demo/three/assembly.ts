import { Color, MeshBasicMaterial, type Mesh } from 'three'
import { pavilion } from '../../examples/three-assembly.js'
import type { DemoContext } from '../context.js'
import { belowStats, still } from '../still.js'
import { solid } from './solid.js'

export default function assembly(demo: DemoContext) {
  const height = demo.slider('Slabs', 4, 22, 11), count = demo.slider('Materials', 1, 5, 3)
  const yaw = demo.slider('Turn', -70, 70, 37)
  const hues = [194, 32, 173, 228, 354]
  const palette = hues.map(hue => new MeshBasicMaterial({ color: new Color().setHSL(hue / 360, .85, .56) }))
  demo.onDispose(() => palette.forEach(material => material.dispose()))
  still(demo, [height, count, yaw], (ctx, steps, n, turn) => {
    belowStats(ctx)
    const building = pavilion(steps, palette.slice(0, n))
    const parts = building.children.map(child => (child as Mesh).geometry)
    const triangles = solid(ctx, parts, hues, turn * Math.PI / 180)
    for (const part of parts) part.dispose()
    demo.stats({ Parts: steps, Meshes: parts.length, Triangles: triangles })
  })
}
