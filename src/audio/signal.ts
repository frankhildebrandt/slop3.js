/** A small deterministic xorshift generator of numbers in [0, 1), so every synthesized sound keeps its own grain. */
export function generator(seed: number) {
  let state = (Math.imul(seed, 0x9e3779b9) >>> 0) || 1
  return () => {
    state ^= state << 13
    state ^= state >>> 17
    state ^= state << 5
    return (state >>> 0) / 0x1_0000_0000
  }
}

/** Coefficient of a one-pole filter with `cutoff` hertz at `sampleRate`. */
export const pole = (cutoff: number, sampleRate: number) => 1 - Math.exp(-2 * Math.PI * cutoff / sampleRate)

/** Scale `data` in place to the level `peak` and fade its last `fade` samples out, so it ends in silence. */
export function normalize(data: Float32Array, peak: number, fade: number) {
  if (fade < 0 || !Number.isFinite(fade)) throw new RangeError('Invalid fade length.')
  const loudest = data.reduce((max, value) => Math.max(max, Math.abs(value)), 0) || 1
  for (let i = 0; i < data.length; i++) data[i] *= peak / loudest * (fade ? Math.min(1, (data.length - i - 1) / fade) : 1)
  return data
}

/** Copy mono `samples` into a reusable buffer for `context`. */
export function monoBuffer(context: BaseAudioContext, samples: Float32Array) {
  const buffer = context.createBuffer(1, samples.length, context.sampleRate)
  buffer.getChannelData(0).set(samples)
  return buffer
}

/** A sine whose pitch falls or rises from `from` to `to` hertz. `time` runs from 0 and `rate` sets how fast it gets there. */
export function sweep(time: number, from: number, to: number, rate: number) {
  const glide = rate === 0 ? time : (1 - Math.exp(-time * rate)) / rate
  return Math.sin(2 * Math.PI * (to * time + (from - to) * glide))
}
