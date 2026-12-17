import { hashAt, noise } from 'slop3.js/terrain/noise'
import type { Context } from './drawing.js'

/** Rake light across the height differences, tint the shallows and mark contours at fixed intervals. */
export function relief(w: number, h: number, elevation: (x: number, y: number) => number) {
  const tile = document.createElement('canvas')
  tile.width = w
  tile.height = h
  const ctx = tile.getContext('2d')!
  const image = ctx.createImageData(w, h)
  const data = image.data
  const heights = new Float32Array(w)
  for (let y = 0; y < h; y++) {
    let west = 0
    for (let x = 0; x < w; x++) {
      const z = elevation(x, y)
      const shade = Math.min(1.48, Math.max(.35, 1 + (2 * z - west - heights[x]) * 19))
      heights[x] = west = z
      const grain = 14 * (hashAt(x, 0, y, 92) - .5)
      const contour = (z + 1.72) * 16 % 1 < .066 ? 19 : 0
      const coast = Math.exp(-Math.abs(z) * 63)
      const i = (x + y * w) * 4
      if (z < 0) {
        const shallow = Math.exp(z * 6.7)
        data[i] = 4 + 56 * coast + grain
        data[i + 1] = 29 + 115 * shallow + 39 * coast + contour + grain
        data[i + 2] = 58 + 103 * shallow + 25 * coast + contour + grain
      } else {
        const ice = Math.max(0, z - .29) * 278
        const forest = 19 * noise(x * .102, y * .102, 91) - 8
        data[i] = (31 + 124 * z + 167 * coast + ice) * shade + grain + contour + forest
        data[i + 1] = (98 + 67 * z + 101 * coast + ice) * shade + grain + contour + forest
        data[i + 2] = (72 + 28 * z + 49 * coast + ice) * shade + grain + contour + forest
      }
      data[i + 3] = 255
    }
  }
  ctx.putImageData(image, 0, 0)
  return tile
}


/** Bilinear interpolation preserves the sampled coastline without inventing islands between survey points. */
export function survey(ctx: Context, values: number[], columns: number, zero: number, range: number) {
  const rows = values.length / columns
  const ratio = Math.min(544 / columns, 352 / rows)
  const width = Math.round(ratio * columns), height = Math.round(ratio * rows)
  const map = relief(width, height, (x, y) => {
    const u = x * (columns - 1) / width, v = y * (rows - 1) / height
    const i = Math.floor(u) + columns * Math.floor(v)
    const s = u % 1, t = v % 1
    const north = values[i] * (1 - s) + values[i + 1] * s
    const south = values[i + columns] * (1 - s) + values[i + columns + 1] * s
    return (north * (1 - t) + south * t - zero) / range
  })
  ctx.save()
  ctx.translate(-width / 2, -height / 2)
  ctx.shadowColor = '#040d21c0'
  ctx.shadowBlur = 18
  ctx.drawImage(map, 0, 0)
  ctx.shadowBlur = 0
  ctx.lineWidth = 1.4
  ctx.strokeStyle = '#dbbd81'
  ctx.strokeRect(-4, -4, width + 8, height + 8)
  for (let i = 1; i < 32; i++) {
    const major = i % 4 === 0, size = major ? 7 : 3
    ctx.fillStyle = '#faebbbbf'
    const x = width * i / 32, y = height * i / 32
    ctx.fillRect(x, 0, 1, size)
    ctx.fillRect(x, height - size, 1, size)
    ctx.fillRect(0, y, size, 1)
    ctx.fillRect(width - size, y, size, 1)
    if (major) {
      ctx.fillStyle = '#e2eee922'
      ctx.fillRect(x, 0, 1, height)
      ctx.fillRect(0, y, width, 1)
    }
  }
  ctx.restore()
}
