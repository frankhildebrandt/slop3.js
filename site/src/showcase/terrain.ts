import { indexedNormals } from 'slop3.js/geometry'
import { roundedBox } from 'slop3.js/geometry/rounded-box'
import { terrainMesh } from 'slop3.js/terrain/mesh'
import { Model } from './mesh.js'

/** Cut a pair of snowy peaks out of a shared height grid above a shallow blue base. */
export function mountains() {
  const side = 49
  const heights = Int16Array.from({ length: side ** 2 }, (_, index) => {
    const x = index % side - 24, z = Math.floor(index / side) - 24
    const peak = (a: number, b: number, slope: number) => Math.max(0, slope - Math.hypot(x - a, z - b))
    const ridge = Math.max(peak(-4, -3, 19), peak(7, 4, 14), peak(-11, 7, 9))
    return Math.round((ridge * (1 + .11 * Math.sin(x * 1.9 + z * .3) + .07 * Math.cos(z * 2.9)) - 1) * 10)
  })
  const { positions, indices } = terrainMesh({ side, rows: side, step: 1, heights }, {
    floor: 0, origin: [-24, -24], refine: (a, b, c, d) => Math.max(a, b, c, d) >= 26,
  })
  const colors = new Uint8Array(positions.length)
  for (let i = 0; i < positions.length; i += 3) {
    const h = positions[i + 1]
    positions[i] /= 21
    positions[i + 1] = h / 145 - .47
    positions[i + 2] /= 21
    colors.set(h > 116 ? [241, 249, 255] : h > 84 ? [97, 131, 187] :
      h > 36 ? [15, 148, 120] : h > 11 ? [97, 191, 88] : [255, 210, 115], i)
  }
  const model = new Model()
  model.add(roundedBox([2.32, .27, 2.32], .102), 0x0e77cf, undefined, [0, -.601, 0])
  model.add({ positions, indices, normals: indexedNormals(positions, indices), colors }, 0xffffff)
  return model.pack()
}
