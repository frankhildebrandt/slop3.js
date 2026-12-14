import { BufferAttribute, BufferGeometry, Color, Matrix4, MeshBasicMaterial } from 'three'
import { canopy } from 'slop3.js/geometry/canopy'
import { selectAnchors } from 'slop3.js/terrain/anchors'
import { groveBatches } from 'slop3.js/terrain/grove'
import { treeInstances } from 'slop3.js/three/trees'

const hub = .84

/** Taper two banks of leaflets from each arching rib. Positive weights flutter in the wind. */
function fronds(model: number[]) {
  for (let leaf = 0; leaf < 15; leaf++) {
    const a = leaf * 2.4
    const lift = .269 + .229 * Math.sin(leaf * 13.7)
    const length = 1.12 - .83 * lift
    const point = (t: number, side: number) => {
      const radius = t * length
      const w = side * Math.sin(Math.PI * t) ** .79
      const h = hub + lift * t - .31 * t * t - .067 * Math.abs(w)
      model.push(radius * Math.cos(a) - .115 * w * Math.sin(a), h,
        radius * Math.sin(a) + .115 * w * Math.cos(a), .01 + t)
    }
    for (let i = 0; i < 16; i++) {
      const t = i / 16, next = (i + 1) / 16
      for (const side of [-1, 1]) {
        point(t, 0)
        point(next, 0)
        const reach = side * (.91 + .22 * Math.sin(i * 17 + leaf))
        point(next, reach)
        point(t, 0)
        point(next, reach)
        point(t + .009 + .019 * Math.sin(i * 7.9 + a) ** 2, reach * .85)
      }
    }
  }
}

const beach = [
  [-102, 32], [-91, 57], [-83, 18], [-74, 44], [-65, 74], [-54, 29], [-46, 17], [-39, 8],
  [37, 11], [45, 17], [53, 34], [66, 55], [71, 19], [82, 72], [93, 25], [106, 59],
]

/** Bake the two windward groves into a compact template and one transform per selected site. */
export function palms() {
  const { positions } = canopy({
    sides: 8, trunk: [[0, .074], [.42, .04], [hub, .028]],
    crown: [[hub - .053, .065], [hub, .13], [hub + .067, .046]],
  }, () => [1, 1, 1])
  const model: number[] = [], instances: number[] = []
  for (let i = 0; i < positions.length; i += 3) {
    model.push(positions[i], positions[i + 1], positions[i + 2], -1)
  }
  fronds(model)
  const shore = { minX: -112, minZ: 0, width: 224, depth: 1, spacing: 7 }
  const sites = selectAnchors<{ x: number, z: number, h: number }>(shore, (_x, z, _r, _b, add) => {
    for (const [x, h] of beach) add({ x, z, h })
  }, site => site.h)
  const groups = groveBatches(sites, { minX: -1.2, minZ: 0, regionSize: 1.2 }, () => 'palm', ({ x, h }) =>
    [x / 100, -.43 + .00165 * Math.abs(x), h / 100, h / 100, h / 275, .67 + (h % 11) * .04, -Math.sign(x) * h / 505, 0])
  const geometry = new BufferGeometry().setAttribute('position', new BufferAttribute(positions, 3))
  const material = new MeshBasicMaterial()
  const matrix = new Matrix4(), light = new Color()
  for (const { instances: rows } of groups) {
    const trees = treeInstances(geometry, material, rows, { rootDepth: 0, hub })
    for (let i = 0; i < trees.count; i++) {
      trees.getMatrixAt(i, matrix)
      trees.getColorAt(i, light)
      const m = matrix.elements
      instances.push(m[12], m[13], m[14], light.r, m[5], m[0], m[4], m[6])
    }
    trees.dispose()
  }
  material.dispose()
  geometry.dispose()
  return { model, instances }
}
