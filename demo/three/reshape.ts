import { CylinderGeometry } from 'three'
import { trim } from '../../examples/three-reshape.js'
import type { DemoContext } from '../context.js'
import { drawSections } from '../core/section-mesh.js'
import { still } from '../still.js'

export default function reshape(demo: DemoContext) {
  const height = demo.slider('Cut height', -50, 100, 37)
  const slope = demo.slider('Tilt', -100, 100, -56), turn = demo.slider('Rotation', -80, 80, 25)
  const shell = new CylinderGeometry(.94, .62, 2, 28, 12, true)
  shell.clearGroups()
  for (let i = 0; i < 12; i++) shell.addGroup(i * 28 * 6, 28 * 6, i % 3)
  demo.onDispose(() => shell.dispose())
  still(demo, [height, slope, turn], (ctx, h, bevel, yaw) => {
    const mesh = trim(shell, bevel / 100, h / 100)
    const points = Array.from(mesh.attributes.position.array, x => 149 * x)
    const triangles: number[] = []
    for (const { start, count, materialIndex } of mesh.groups) {
      for (let i = start; i < start + count; i += 3) triangles.push(i, i + 1, i + 2, materialIndex ?? 0)
    }
    drawSections(ctx, { points, triangles }, [189, 208, 36], true, yaw * Math.PI / 180)
    demo.stats({ Input: shell.index!.count / 3, Output: triangles.length / 4, Bands: mesh.groups.filter(g => g.count).length })
    mesh.dispose()
  })
}
