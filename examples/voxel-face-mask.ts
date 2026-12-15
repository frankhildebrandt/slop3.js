import { FaceMask } from 'slop3.js/voxel/face-mask'

export function hollow(side: number, radius: number) {
  const faces = new FaceMask(side)
  const solid = new Uint8Array([0, 1])
  const cells = new Uint16Array(side ** 3).fill(1)
  const mid = Math.floor(side / 2)
  for (let i = 0; i < cells.length; i++) {
    const x = i % side, z = Math.floor(i / side) % side, y = Math.floor(i / side ** 2)
    if (Math.hypot(x - mid, y - mid, z - mid) <= radius) cells[i] = 0
  }
  return cells.map((id, i) => id ? faces.visible(cells, i, i, solid) : 0)
}
