import { BlockFaces } from 'slop3.js/voxel/block-faces'
import { cubeFaces, SurfaceBuffer } from 'slop3.js/voxel/surfaces'

export function ridge(height: number) {
  const out = new SurfaceBuffer(cubeFaces)
  const faces = new BlockFaces({ tilesPerSide: 1, tileSize: 16 })
  const shape = { heights: [1, height, 1, height] }
  for (const face of cubeFaces) faces.append(out, face, 0, 0, 0, 0, shape)
  return out.pack()!
}
