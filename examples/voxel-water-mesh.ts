import { WaterMesh } from 'slop3.js/voxel/water-mesh'
import { BlockFaces } from 'slop3.js/voxel/block-faces'
import { cubeFaces, SurfaceBuffer } from 'slop3.js/voxel/surfaces'
import { WaterVertices } from 'slop3.js/voxel/water-vertices'

export function spill(height: number) {
  const corners = new WaterVertices(x => x > 0 ? 1 : 0, {
    size: 2, minY: 0, maxDepth: 3, height: id => id * height,
  })
  const faces = new BlockFaces({ tilesPerSide: 1, tileSize: 8 })
  const water = new WaterMesh(new SurfaceBuffer(cubeFaces), faces, corners, { base: 0, waterline: 0 })
  water.append(cubeFaces[4], 0, 0, 0, 0, height)
  return water.pack()!
}
