import { DetailSphere } from 'slop3.js/terrain/detail'
import { TerrainRing } from 'slop3.js/terrain/ring'
import { TileUpdates } from 'slop3.js/terrain/tiles'

export const extent = 64

/** Keep the local sonar footprint and the fine-to-coarse rim in one incremental texture. */
export function survey() {
  const mask = new Uint8Array(extent * extent)
  const pixels = new Float32Array(mask.length * 4)
  const detail = new DetailSphere(1)
  const tiles = new TileUpdates<number>(extent, extent, 8)
  const ring = new TerrainRing(extent, extent, (_, __, near) =>
    [near(-1, 0), near(1, 0), near(0, -1), near(0, 1)].includes('near') ? .74 : .31)

  for (let i = 0; i < mask.length; i++) {
    const x = (i % extent - 32) * .26, z = (Math.floor(i / extent) - 32) * .26
    const canyon = Math.sin(.92 * x + Math.sin(z * 1.46)) + Math.sin(1.64 * z - .4 * x)
    const shoals = Math.cos(2.6 * x + z) + Math.sin(3.9 * z + 1.47 * x)
    pixels[i * 4] = .49 + canyon * .169 + shoals * .063 + .038 * Math.sin(6 * x - 3 * z)
  }

  return (cx: number, cz: number, radius: number) => {
    if (!detail.update([cx, 0, cz], radius)) return
    for (let i = 0; i < mask.length; i++) {
      const x = i % extent, z = Math.floor(i / extent)
      const active = Number(detail.intersectsColumn(x, z))
      if (mask[i] === active) continue
      mask[i] = active
      tiles.queue(x, z, 1)
    }
    tiles.flush(
      (x, z) => mask[x + z * extent] || ring.at(mask, x, z),
      tile => tiles.forTile(tile, (i, _, value = 0) => {
        pixels[i * 4 + 1] = mask[i]
        pixels[i * 4 + 2] = mask[i] ? 0 : value
      }),
    )
    return pixels
  }
}
