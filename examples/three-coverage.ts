import { CoverageTextures } from 'slop3.js/three/coverage'
import { CoverageMask } from 'slop3.js/voxel/coverage'

export function coast(width: number, rows: number, radius: number, band: number) {
  const textures = new CoverageTextures()
  textures.bind(new CoverageMask(width, rows, band), true)
  for (let z = 0; z < rows; z++) {
    for (let x = 0; x < width; x++) {
      const distance = Math.hypot(x - width / 2, z - rows / 2)
      textures.set(x, z, distance <= radius, z > rows / 2 + Math.sin(x))
    }
  }
  textures.update()
  return textures
}
