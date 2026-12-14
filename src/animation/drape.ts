type Offset = [number, number, number]
interface Cut { width: number, pinY: number, drop: number }

/** Relative XYZ offsets for two cloth morphs. The centerline is X=0, with Y up and -Z behind. */
export function hemOffsets(x: number, y: number, { width, pinY, drop }: Cut) {
  if (!(width > 0 && drop > 0 && Number.isFinite(width + pinY + drop))) {
    throw new RangeError('Expected a finite pin and positive cloth width and drop.')
  }
  if (y >= pinY) return
  const t = Math.min(1, (pinY - y) / drop)
  const flex = t * t * (3 - 2 * t)
  const side = x / width, bend = flex * (drop / .39)
  const trailing: Offset = [side * .022 * bend, .036 * bend, -.101 * bend]
  const sideways: Offset = [width * .149 * flex, side * .035 * bend, side * .054 * bend]
  return { trailing, sideways }
}

/** Sample trailing and sideways weights at a stride phase in turns. Z is zero for 3D animation tracks. */
export function drapeTarget(phase: number, pull: number, flutter: number, swing: number): Offset {
  const angle = phase * (2 * Math.PI)
  return [pull + flutter * Math.cos(angle * 2 - .45), swing * Math.sin(angle - .38), 0]
}

/** Advance two coupled-in-time cloth weights in place. Keep one driver per independently moving panel. */
export class Drape {
  private readonly velocity = [0, 0]

  constructor(readonly weights: number[] | Float32Array = [0, 0]) {
    if (weights.length < 2) throw new RangeError('Expected two cloth weights.')
  }

  /** Share one damped oscillator evaluation across both axes and cap discontinuities at 100 ms. */
  step(seconds: number, trailing: number, sideways: number) {
    if (!Number.isFinite(seconds) || !Number.isFinite(trailing) || !Number.isFinite(sideways)) {
      throw new RangeError('Expected finite time and cloth targets.')
    }
    if (seconds <= 0) return this.weights
    const dt = Math.min(seconds, .1), decay = 11, frequency = 22
    const a = Math.exp(-decay * dt), s = Math.sin(frequency * dt), c = Math.cos(frequency * dt)
    for (let axis = 0; axis < 2; axis++) {
      const target = axis === 0 ? trailing : sideways
      const from = this.weights[axis] - target
      const bend = (this.velocity[axis] + decay * from) / frequency
      const rest = a * (from * c + bend * s)
      this.velocity[axis] = a * frequency * (-from * s + bend * c) - decay * rest
      this.weights[axis] = target + rest
    }
    return this.weights
  }
}
