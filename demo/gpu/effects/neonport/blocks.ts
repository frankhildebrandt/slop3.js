import { clusterLights } from 'slop3.js/lighting/clusters'
import { lightColumns } from 'slop3.js/lighting/columns'
import { lightPalette } from 'slop3.js/lighting/palette'

export const width = 48
const rows = 3
const reach = 8

function rooftop(x: number, z: number) {
  const jitter = Math.sin(x * 39.37 + z * 58.91) * 3942.18
  const dx = Math.abs(x - width / 2)
  const arch = 1 - Math.exp(-.13 * dx * dx)
  const height = 6 + 2 * z + Math.round((9 + 17 * arch) * (jitter - Math.floor(jitter)))
  return { cell: [x, height, z] as const, index: x + z * width }
}

/** Pack height, rail light, warm channel and beacon weight into one texel per facade. */
export function district() {
  const windows = new Float32Array(width * width * 4)
  const lamps = Array.from({ length: width * rows }, (_, i) => rooftop(i % width, Math.floor(i / width)))
  for (const { index, cell } of lamps) windows[4 * index] = cell[1]
  const field = { origin: [0, 0, 0] as const, width, depth: rows, size: 1 }
  let lastColumn = -1, lastPower = -1, lastLimit = -1
  let palette = new Uint8Array()
  return (x: number, power: number, limit: number) => {
    if (x === lastColumn && power === lastPower && limit === lastLimit) return
    if (limit !== lastLimit) {
      for (const lamp of lamps) windows[lamp.index * 4 + 3] = 0
      for (const { source, count } of clusterLights(lamps, limit)) windows[source.index * 4 + 3] = Math.sqrt(count)
      lastLimit = limit
    }
    if (lastPower !== power) {
      palette = new Uint8Array(lightPalette([1, .47, .075], reach, { power }).buffer)
      lastPower = power
      lastColumn = -1
    }
    if (x !== lastColumn) {
      const train = { cell: [x, 0, 0] as const }
      for (const { index } of lamps) {
        windows[index * 4 + 1] = 0
        windows[index * 4 + 2] = 0
      }
      for (const [i, z] of lightColumns([train], field, () => reach)) {
        const level = (reach - Math.abs(i - x) - z) * 4
        const at = (i + width * z) * 4
        windows[at + 1] = palette[level] / 255
        windows[at + 2] = palette[level + 1] / 255
      }
      lastColumn = x
    }
    return windows
  }
}
