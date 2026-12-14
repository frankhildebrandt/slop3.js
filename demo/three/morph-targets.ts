import { BufferGeometry, Float32BufferAttribute, Mesh, MeshBasicMaterial, Vector3 } from 'three'
import { setMorphWeights, setRelativeMorphs } from 'slop3.js/three/morph-targets'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { drawSections } from '../core/section-mesh.js'

/** Raise each folded paper wing independently. Both sides share the same spine. */
function bird() {
  const points = [0, 69, 35, 0, -101, 12, 0, 23, 57, 0, 148, 21, 0, 133, 69]
  const triangles: number[] = []
  for (const sign of [-1, 1]) {
    const offset = points.length / 3
    points.push(25 * sign, 18, 8, 85 * sign, 67, 46, 235 * sign, 98, 12, 112 * sign, -16, 2,
      52 * sign, -36, 34, 50 * sign, -138, 22, 12 * sign, 108, 35)
    const [a, b, c, d, e, f, g] = Array.from({ length: 7 }, (_, i) => i + offset)
    for (const [i, j, k, hue] of [[0, a, b, 2], [2, a, 0, 1], [b, a, e, 0], [b, e, c, 1], [e, d, c, 2],
      [1, e, a, 1], [1, a, 2, 0], [f, e, 1, 2], [0, g, 4, 1], [4, g, 3, 0], [0, 4, 3, 1]]) {
      triangles.push(i, sign > 0 ? j : k, sign > 0 ? k : j, hue)
    }
  }
  const geometry = new BufferGeometry().setAttribute('position', new Float32BufferAttribute(points, 3))
  setRelativeMorphs(geometry, (x, y) => {
    if (Math.abs(x) < 24 || y < -110) return
    return { [x < 0 ? 'left' : 'right']: [-x * .48, .12 * Math.abs(x), .84 * Math.abs(x)] }
  })
  return { mesh: new Mesh(geometry, new MeshBasicMaterial()), triangles }
}

export default function morphs(demo: DemoContext) {
  const left = demo.slider('Left wing', 0, 100, 33), right = demo.slider('Right wing', 0, 100, 58)
  const turn = demo.slider('Rotation', -60, 60, 16)
  const { mesh, triangles } = bird()
  demo.onDispose(() => { mesh.geometry.dispose(); mesh.material.dispose() })
  still(demo, [left, right, turn], (ctx, l, r, yaw) => {
    setMorphWeights(mesh, { left: l / 100, right: r / 100 })
    const points: number[] = [], vertex = new Vector3()
    for (let i = 0; i < mesh.geometry.attributes.position.count; i++) {
      mesh.getVertexPosition(i, vertex).toArray(points, points.length)
    }
    drawSections(ctx, { points, triangles }, [188, 211, 38], true, yaw * Math.PI / 180)
    demo.stats({ Targets: mesh.morphTargetInfluences!.length, Left: l + '%', Right: r + '%' })
  })
}
