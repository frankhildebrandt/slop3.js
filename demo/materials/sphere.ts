import type { MaterialMaps } from 'slop3.js/materials'
import { image } from './preview.js'

type Maps = MaterialMaps<'color' | 'normal' | 'orm' | 'emissive'>

/** Interpolate a channel across the current texel and its wrapped neighbors. */
function read(map: Uint8ClampedArray, i: number, dx: number, dy: number, u: number, v: number) {
  const top = map[i] * (1 - u) + map[i + dx] * u
  const bottom = map[i + dy] * (1 - u) + map[i + dy + dx] * u
  return top * (1 - v) + bottom * v
}

/** Approximate a softbox reflection with a roughness-dependent specular lobe. */
function softbox(half: number, spread: number) {
  const h = Math.max(0, half)
  const d = 1 - h * h * (1 - spread * spread)
  return (spread / d) ** 2
}

/** Wrap four tiles around the equator. Rotate the model and studio lights independently, in radians. */
export function sphere({ color, normal, orm, emissive }: Maps, angle: number, size = 560, light = 0) {
  const width = Math.sqrt(color.length / 4)
  const c = Math.cos(light), s = Math.sin(light)
  const pixels = new Uint8ClampedArray(size * size * 4)
  const radius = size / 2
  for (let row = 0; row < size; row++) {
    const y = 1 - (row + .5) / radius
    const rowRadius = Math.sqrt(1 - y * y)
    const v = (1.5 - 2 * Math.asin(y) / Math.PI) * width - .5
    const iy = Math.floor(v) % width, fy = v - Math.floor(v)
    const dy = (iy + 1 === width ? 1 - width : 1) * width * 4
    for (let col = 0; col < size; col++) {
      const screenX = (col + .5) / radius - 1
      const depth = rowRadius * rowRadius - screenX * screenX
      const coverage = Math.min(1, .5 + depth * radius / 2)
      if (coverage <= 0) continue
      const x = depth < 0 ? Math.sign(screenX) * rowRadius : screenX
      const z = Math.sqrt(Math.max(0, depth))
      const longitude = Math.atan2(x, z) - angle
      const u = (.5 + 2 * longitude / Math.PI) * width - .5
      const ix = ((Math.floor(u) % width) + width) % width, fx = u - Math.floor(u)
      const dx = (ix + 1 === width ? 1 - width : 1) * 4
      const i = (iy * width + ix) * 4

      const tx = read(normal, i, dx, dy, fx, fy) - 127.5
      const ty = read(normal, i + 1, dx, dy, fx, fy) - 127.5
      const tz = read(normal, i + 2, dx, dy, fx, fy) - 127.5
      const length = Math.sqrt(tx * tx + ty * ty + tz * tz)
      const radial = tz - ty * y / rowRadius
      const localX = (x * radial + tx * z / rowRadius) / length
      const localY = (y * tz + ty * rowRadius) / length
      const nx = localX * c - localY * s
      const ny = localX * s + localY * c
      const nz = (z * radial - tx * x / rowRadius) / length

      const occlusion = read(orm, i, dx, dy, fx, fy) / 255
      const roughness = read(orm, i + 1, dx, dy, fx, fy) / 255
      const metal = read(orm, i + 2, dx, dy, fx, fy) / 255
      const key = Math.max(0, -.56 * nx + .67 * ny + .49 * nz)
      const diffuse = (.16 + .08 * ny + 1.1 * key + .12 * Math.max(0, nx)) * occlusion
      const spread = .15 + .7 * roughness * roughness
      const shine = softbox(-.324 * nx + .388 * ny + .862 * nz, spread)
        + .35 * softbox(.88 * nx + .12 * ny + .457 * nz, spread)
      const rim = (.14 + .08 * y) * (1 - z) ** 3
      const reflection = rim + .04 * (1 - metal) * shine
      const tint = diffuse * (1 - .65 * metal) + .45 * metal * shine
      const out = (row * size + col) * 4
      for (let c = 0; c < 3; c++) {
        const base = read(color, i + c, dx, dy, fx, fy)
        const glow = read(emissive, i + c, dx, dy, fx, fy)
        pixels[out + c] = Math.sqrt(base * base * tint + 255 * 255 * reflection + glow * glow)
      }
      pixels[out + 3] = coverage * read(color, i + 3, dx, dy, fx, fy)
    }
  }
  return image(pixels)
}
