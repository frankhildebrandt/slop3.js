import { checkSize, type RGB, type Surface } from './surface.js'
import { clamp, wrap } from './patterns.js'

interface Atlas {
  width: number
  color: Uint8ClampedArray
  normal: Uint8ClampedArray
  emissive: Uint8ClampedArray
}

interface TileOptions {
  /** Upper left corner including the repeated border, in atlas pixels. */
  x: number
  y: number
  gutter?: number
  normalStrength?: number
  /** Minimum alpha byte for height. Raise it for targets that premultiply RGB. */
  reliefFloor?: number
  emissionTint?: RGB
}

function opaque(colors: Uint8ClampedArray) {
  for (let i = 3; i < colors.length; i += 4) if (colors[i] < 255) return false
  return true
}

/** Pack RGBA color, tangent XY + roughness + height, and emissive light. Cutouts keep a flat relief silhouette. */
export function writeAtlasTile(surface: Surface, target: Atlas, options: TileOptions) {
  const { width, height, colors, heights, roughness, emission } = surface
  const { color, normal, emissive } = target
  const { x: left, y: top, gutter = 0, normalStrength = 1, reliefFloor = 0 } = options
  const rows = color.length / (4 * target.width)
  checkSize(target.width, rows)
  checkSize(width, height)
  if (color.length !== normal.length || color.length !== emissive.length || colors.length !== width * height * 4 ||
      [heights, roughness, emission].some(channel => channel.length !== width * height)) {
    throw new RangeError('Mismatched surface or atlas channels.')
  }
  if (![left, top, gutter, reliefFloor].every(n => Number.isSafeInteger(n) && n >= 0) ||
      left + width + 2 * gutter > target.width || top + height + 2 * gutter > rows ||
      reliefFloor > 255 || !Number.isFinite(normalStrength)) throw new RangeError('Invalid atlas placement or relief.')
  const [r, g, b] = surface.emissionTint ?? options.emissionTint ?? [255, 255, 255]
  const relief = opaque(colors)
  for (let py = -gutter; py < height + gutter; py++) {
    const y = wrap(py, height)
    const row = y * width, below = (y + 1) % height * width, above = (y + height - 1) % height * width
    let i = 4 * (left + (top + py + gutter) * target.width)
    for (let px = -gutter; px < width + gutter; px++, i += 4) {
      const x = wrap(px, width), p = row + x
      const dx = (heights[row + (x + width - 1) % width] - heights[row + (x + 1) % width]) * normalStrength
      const dy = (heights[below + x] - heights[above + x]) * normalStrength
      const length = Math.hypot(dx, dy, 1)
      color[i] = colors[p * 4]
      color[i + 1] = colors[p * 4 + 1]
      color[i + 2] = colors[p * 4 + 2]
      color[i + 3] = colors[p * 4 + 3]
      normal[i] = 127.5 * (1 + dx / length)
      normal[i + 1] = 127.5 * (1 + dy / length)
      normal[i + 2] = roughness[p]
      normal[i + 3] = relief ? reliefFloor + Math.round(clamp(heights[p]) * (255 - reliefFloor)) : 255
      const glow = emission[p] / 255
      emissive[i] = glow * r
      emissive[i + 1] = glow * g
      emissive[i + 2] = glow * b
      emissive[i + 3] = 255
    }
  }
}
