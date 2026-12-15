import { VoxelPacker } from 'slop3.js/voxel/packing'
import { visibleLayers } from 'slop3.js/voxel/layers'
import { SectionOcclusion } from 'slop3.js/voxel/occlusion'
import { FaceMask } from 'slop3.js/voxel/face-mask'
import { cubeFaces } from 'slop3.js/voxel/surfaces'
import { suit } from './suit.js'

const side = 8, area = side ** 2, volume = side ** 3
const solid = new Uint8Array([0,1,1,1,1,1,1,1])

/** Decode one vertical strip at a time. Boundary faces still consult the neighbouring suit cells. */
export function explorer() {
  const codec = new VoxelPacker()
  const sections = new SectionOcclusion(side, solid)
  const masks = new FaceMask(side)
  const vertices: number[] = []
  let cells = 0, packed = 0
  for (let z0 = -20; z0 < 20; z0 += side) for (let x0 = -20; x0 < 20; x0 += side) {
    const read = (x: number, y: number, z: number) => suit(x0 + x, y, z0 + z)
    const column = Uint16Array.from({ length: area * 40 }, (_, i) =>
      read(i % side, Math.floor(i / area), Math.floor(i / side) % side))
    const snapshot = codec.pack(column)
    packed += snapshot.data.byteLength
    const data = codec.unpack(snapshot)
    for (const layer of visibleLayers(side, 0, solid, data)) {
      const offset = layer * volume
      const faces = sections.classify(data, offset, side * layer, read, true)
      if (faces === 0) continue
      for (let j = 0; j < volume; j++) {
        const id = data[offset + j]
        if (!id) continue
        cells++
        const bits = faces === undefined ? masks.visible(data, offset + j, j, solid) : faces & masks.edges[j]
        if (!bits) continue
        const x = j % side, y = Math.floor((offset + j) / area), z = Math.floor(j / side) % side
        const panel = layer + x0 * .03125 + z0 * .0078125
        for (let i = 0; i < 6; i++) {
          if (!(bits & (1 << i))) continue
          const face = cubeFaces[i], [dx, dy, dz] = face.normal
          if ((masks.edges[j] & (1 << i)) && read(x + dx, y + dy, z + dz)) continue
          for (const k of [0,1,2,0,2,3]) {
            const [vx, vy, vz] = face.vertices[k]
            vertices.push(x0+x+vx-.5, y+vy-18, z0+z+vz-.5, id, dx, dy, dz, panel)
          }
        }
      }
    }
  }
  return { vertices, cells, packed }
}
