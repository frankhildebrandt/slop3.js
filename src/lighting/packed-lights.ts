interface Position { x: number, y: number, z: number }
interface Carried extends Position { w: number }
interface Lamp {
  position: Position
  color: { r: number, g: number, b: number }
  distance: number
  decay: number
  intensity: number
  visible: boolean
}

/** Two vec4s per active point light followed by one per carried light. Counts and shared decay are separate uniforms. */
export class PackedLights {
  readonly data: Float32Array<ArrayBuffer>
  private readonly previous: Float32Array
  count = 0
  carried = 0
  decay = 0

  constructor(private readonly capacity: number, private readonly extra = 0) {
    if (![capacity, extra].every(n => Number.isSafeInteger(n) && n >= 0)) throw new RangeError('Invalid light budget.')
    this.data = new Float32Array(capacity * 8 + extra * 4)
    this.previous = new Float32Array(this.data.length)
  }

  /** Upload the full buffer on true. Read counts every call, including when a prefix shrinks. */
  update(lamps: readonly Lamp[], weights: ArrayLike<number>, carried: readonly Carried[] = [], count = carried.length) {
    if (!Number.isSafeInteger(count) || count < 0 || count > this.extra || count > carried.length) {
      throw new RangeError('Invalid carried light count.')
    }
    const { data } = this
    let used = 0
    for (let i = 0; i < lamps.length && used < this.capacity * 8; i++) {
      const lamp = lamps[i]
      if (!lamp.visible || lamp.intensity <= 0 || lamp.distance <= 0) continue
      const power = lamp.intensity / Math.PI
      data[used++] = lamp.position.x
      data[used++] = lamp.position.y
      data[used++] = lamp.position.z
      data[used++] = lamp.distance
      data[used++] = lamp.color.r * power
      data[used++] = lamp.color.g * power
      data[used++] = lamp.color.b * power
      data[used++] = weights[i] ?? 1
      this.decay = lamp.decay
    }
    this.count = used / 8
    this.carried = count
    for (let i = 0; i < count; i++) {
      const point = carried[i]
      data[used++] = point.x
      data[used++] = point.y
      data[used++] = point.z
      data[used++] = point.w
    }
    for (let i = 0; i < used; i++) {
      if (data[i] === this.previous[i]) continue
      this.previous.set(data)
      return true
    }
    return false
  }
}
