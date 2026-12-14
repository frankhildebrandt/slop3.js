import { VoxelLightField } from 'slop3.js/lighting/voxel-field'

export function crystalLight(size: number, reach: number) {
  const palettes = [[163, 65, 255], [26, 205, 255], [255, 104, 52]].map(rgb => {
    const ramp = new Uint8Array(4 * (reach + 1))
    for (let i = 1; i <= reach; i++) {
      const gain = (i / reach) ** 1.6
      ramp.set([...rgb.map(c => c * gain), 255], i * 4)
    }
    return new Uint32Array(ramp.buffer)
  })
  const field = new VoxelLightField(size, size, size, palettes)
  const q = Math.floor(size / 4)
  field.rebuild((x, y, z) => x !== 2*q || y > q || z < q, [0, 0, 0], [
    { cell: [q, 3, 2*q], tone: 0 }, { cell: [3*q, 4, 2*q], tone: 1 },
    { cell: [2*q, 3, q - 1], tone: 2 },
  ])
  return field.pixels
}
