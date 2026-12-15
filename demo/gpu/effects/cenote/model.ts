import { neighborhood } from 'slop3.js/voxel/neighborhood'
import { WaterVertices } from 'slop3.js/voxel/water-vertices'
import { WaterMesh } from 'slop3.js/voxel/water-mesh'
import { BlockFaces } from 'slop3.js/voxel/block-faces'
import { cubeFaces, SurfaceBuffer } from 'slop3.js/voxel/surfaces'
import { high, side, terraces } from './terraces.js'

/** Group the indexed surfaces into a single two-texel vertex stream for native and translated shaders. */
export function springs() {
  const cells = terraces()
  const read = neighborhood(side, cells, [], () => 0)
  const corners = new WaterVertices(read, {
    size: side, minY: 0, maxDepth: 16, height: id => id === 2 ? 1 : id === 3 ? .91 : 0, falling: 3,
    corner: (at,x,y,z) => at(x,y+1,z) === 3 || at(x-1,y+1,z) === 3 ||
      at(x,y+1,z-1) === 3 || at(x-1,y+1,z-1) === 3 ? 1 : .94,
  })
  const faces = new BlockFaces({ tilesPerSide: 1, tileSize: 1 })
  const rock = new SurfaceBuffer(cubeFaces)
  const trunk = new SurfaceBuffer(cubeFaces), crown = new SurfaceBuffer(cubeFaces)
  const water = new WaterMesh(new SurfaceBuffer(cubeFaces), faces, corners, { base: 0, waterline: 4 })
  let pools = 0, falls = 0
  for (let y = 0; y < high; y++) for (let z = 0; z < side; z++) for (let x = 0; x < side; x++) {
    const cell = read(x, y, z)
    if (!cell) continue
    for (const face of cubeFaces) {
      const [dx,dy,dz] = face.normal
      if ((dy < 0 && cell < 4) || read(x+dx, y+dy, z+dz)) continue
      if (cell >= 4) faces.append(cell === 4 ? trunk : crown, face, x, y, z, 0)
      else if (cell === 1) faces.append(rock, face, x, y, z, 0)
      else {
        water.append(face, x, y, z, 0, cell === 3 ? .91 : 1)
        if (dy) pools++
        else falls++
      }
    }
  }
  const vertices: number[] = []
  const surface = water.pack()!
  const wood = trunk.pack()!, petals = crown.pack()!
  for (const mesh of [rock.pack()!, surface, wood, petals]) {
    for (const i of mesh.indices) {
      const j = i * 3
      const stone = mesh !== surface
      const kind = mesh === wood ? 3 : mesh === petals ? 4 : stone ? 0 : mesh.normals[j+1] ? 1 : 2
      vertices.push(mesh.positions[j]-24, mesh.positions[j+1], mesh.positions[j+2]-24, kind,
        mesh.normals[j], mesh.normals[j+2], stone ? 0 : surface.depth[i], stone ? 0 : surface.flow[j+2])
    }
  }
  return { vertices, pools, falls, stone: rock.indices.length / 6 }
}
