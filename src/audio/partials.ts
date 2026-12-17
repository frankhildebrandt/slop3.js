export type PartialTone = readonly [ratio: number, gain: number, damping: number]

/** Sum exponentially damped sinusoidal partials, with optional negative time for a delayed onset. */
export function ring(time: number, frequency: number, partials: readonly PartialTone[]) {
  if (time < 0) return 0
  const phase = time * frequency * 2 * Math.PI
  let value = 0
  for (const [ratio, gain, damping] of partials) value += Math.sin(phase * ratio) * gain * Math.exp(-time * damping)
  return value
}

/** Synthesize a struck bowl with a soft onset and an inharmonic tail. */
export function voiceBowl(data: Float32Array, sampleRate: number, frequency: number) {
  const partials = [[1, .66, 5.5], [2.02, .22, 9.4], [2.76, .12, 12.3]] as const
  for (let i = 0; i < data.length; i++) {
    const time = i / sampleRate
    data[i] = ring(time, frequency, partials) * Math.min(1, time * 170, (data.length - i - 1) / (sampleRate * .045))
  }
}

/** Voice an open flue with a brief chiff, a swelling fundamental and a slow release of wind. */
export function voiceOrganPipe(data: Float32Array, sampleRate: number, frequency: number) {
  for (let i = 0; i < data.length; i++) {
    const t = i / sampleRate
    const phase = 2 * Math.PI * frequency * t + .035 * Math.sin(2 * Math.PI * 3 * t)
    const breath = (1 - Math.exp(-t * 12)) * Math.exp(-Math.max(0, t - .8) * 5)
    const flue = .72 * Math.sin(phase) + .16 * Math.sin(2 * phase) + .09 * Math.sin(3 * phase)
    const chiff = .14 * Math.exp(-22 * t) * Math.sin(phase * 5.03)
    data[i] = breath * (flue + chiff) * Math.min(1, (data.length - i - 1) / (sampleRate * .06))
  }
}
