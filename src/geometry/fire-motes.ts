import type { Point3 } from '../frustum.js'

type Seed = (x: number, y: number, z: number, salt: number) => number
type Drift = { color: Point3, height: number } & ({ motion?: 'mist' } | { motion: 'trail', heading: number })
type Style = 'fire' | 'torch' | 'campfire'
const perFire = 17

/** Reusable point attributes for the fire particle shaders. Supply a deterministic seed in [0, 1). */
export class FireMotes {
  readonly positions: Float32Array<ArrayBuffer>
  readonly shapes: Float32Array<ArrayBuffer>
  readonly colors: Float32Array<ArrayBuffer>
  count = 0

  constructor(sources: number, private readonly seed: Seed) {
    if (!Number.isSafeInteger(sources) || sources < 0) throw new RangeError('Invalid source count.')
    this.positions = new Float32Array(sources * perFire * 3)
    this.shapes = new Float32Array(sources * perFire * 4)
    this.colors = new Float32Array(this.positions.length)
  }

  clear() { this.count = 0 }

  /** Append one group. Color is read only for drifting, mist or trail particles. */
  add([x, y, z]: Point3, style: Style = 'fire', offset?: Point3, drift?: Drift) {
    const torch = style === 'torch'
    const campfire = style === 'campfire'
    const trail = drift?.motion === 'trail' ? drift : undefined
    const variant = trail ? 5 : drift?.motion === 'mist' ? 4 : 3
    const size = trail ? 15 : drift ? 8 : torch ? 7 : perFire
    if ((this.count + size) * 3 > this.positions.length) throw new RangeError('Fire mote capacity exceeded.')
    const height = drift ? drift.height : torch ? .71 : campfire ? .20 : .74
    const { positions, shapes, colors } = this
    for (let i = size - 1; i >= 0; i--) {
      const kind = drift ? variant : torch ? (i >= 5 ? 2 : 0) : i >= 14 ? 1 : i >= 11 ? 2 : 0
      const p = this.count * 3, s = this.count * 4
      positions[p] = x + (offset?.[0] ?? .5)
      positions[p + 1] = y + (offset?.[1] ?? height) + (kind === 1 ? .59 : 0)
      positions[p + 2] = z + (offset?.[2] ?? .5)
      shapes[s] = this.seed(x, y * 31 + i, z, 921)
      shapes[s + 1] = trail?.heading ?? this.seed(x, y * 31 + i, z, 631) * Math.PI * 2
      shapes[s + 2] = kind
      shapes[s + 3] = torch ? 2 : Number(campfire)
      if (drift) colors.set(drift.color, p)
      this.count++
    }
  }
}
