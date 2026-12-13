import { cells, clamp, hashAt, noise, smooth, warp, wrap } from './patterns.js'

/** Dimensions use cell units. Scratch angles use radians, spread ranges from parallel to isotropic. */
export type DetailField = { period: number; seed: number } & (
  | { type: 'cracks'; width: number; jaggedness: number }
  | { type: 'scratches'; length: number; width: number; angle: number; spread: number }
  | { type: 'grain' }
  | { type: 'scatter'; radius: number; variation: number; density: number }
)

type Mark = (x: number, y: number, ix: number, iy: number) => number

function checkUnit(...values: number[]) {
  if (values.some(value => clamp(value) !== value)) throw new RangeError('Expected detail settings between zero and one.')
}

/** Use wrapped cell identities but measure distance to the nearest unwrapped copy of each mark. */
function marks(period: number, seed: number, reach: number, draw: Mark) {
  return (u: number, v: number) => {
    const x = u * period, y = v * period
    const cx = Math.floor(x), cy = Math.floor(y)
    const fx = x - cx, fy = y - cy
    let value = 0
    for (let dy = Math.floor(fy - reach); dy <= Math.floor(fy + reach); dy++) {
      const iy = wrap(cy + dy, period)
      for (let dx = Math.floor(fx - reach); dx <= Math.floor(fx + reach); dx++) {
        const ix = wrap(cx + dx, period)
        const px = fx - dx - hashAt(ix, iy, 0, seed)
        const py = fy - dy - hashAt(ix, iy, 1, seed)
        if (px * px + py * py <= reach * reach) value = Math.max(value, draw(px, py, ix, iy))
      }
    }
    return value
  }
}

/** Distort the cell borders at two scales for broad turns and small fractures. */
function cracks({ period, seed, width, jaggedness }: Extract<DetailField, { type: 'cracks' }>) {
  checkUnit(width, jaggedness)
  if (!width) return () => 0
  const mask = (u: number, v: number) => 1 - smooth(width * .12, width, cells(u, v, period, seed).boundary)
  if (!jaggedness) return mask
  const amount = .38 * jaggedness / period
  return (u: number, v: number) => {
    const [x, y] = warp(u, v, period * 2, seed + 5, amount)
    return mask(...warp(x, y, period * 9, seed + 17, amount * .24))
  }
}

/** Taper each stroke towards its ends and vary its length independently of orientation. */
function scratches({ period, seed, length, width, angle, spread }: Extract<DetailField, { type: 'scratches' }>) {
  checkUnit(length, width, spread)
  if (!Number.isFinite(angle)) throw new RangeError('Expected a finite scratch angle.')
  if (!length || !width) return () => 0
  return marks(period, seed, Math.hypot(length, width) / 2, (x, y, ix, iy) => {
    const theta = angle + (hashAt(ix, iy, 2, seed) - .5) * Math.PI * spread
    const c = Math.cos(theta), s = Math.sin(theta)
    const along = 2 * (x * c + y * s) / (length * (.55 + .45 * hashAt(ix, iy, 3, seed)))
    if (Math.abs(along) >= 1) return 0
    const across = 2 * Math.abs(y * c - x * s)
    return (1 - smooth(0, width * (1 - along * along), across)) * (1 - along ** 4)
  })
}

/** Compile a tileable detail mask. Cuts and raised particles both return high coverage. */
export function detailField(config: DetailField): (u: number, v: number) => number {
  const { period, seed } = config
  if (!Number.isSafeInteger(period) || period < 1 || !Number.isSafeInteger(seed)) {
    throw new RangeError('Expected a positive integer period and an integer seed.')
  }
  switch (config.type) {
    case 'grain': return (u, v) => noise(u, v, period, seed)
    case 'cracks': return cracks(config)
    case 'scratches': return scratches(config)
    case 'scatter': {
      const { radius, variation, density } = config
      checkUnit(radius, variation, density)
      if (!radius || !density) return () => 0
      return marks(period, seed, radius, (x, y, ix, iy) => {
        if (hashAt(ix, iy, 2, seed) >= density) return 0
        const r = radius * (1 - variation * hashAt(ix, iy, 3, seed))
        return 1 - smooth(0, r * r, x * x + y * y)
      })
    }
    default: throw new RangeError('Unknown detail field.')
  }
}
