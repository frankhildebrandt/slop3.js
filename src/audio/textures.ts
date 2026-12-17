import { generator, normalize, pole } from './signal.js'

/** Fill a low-frequency impact with a falling noise cutoff and a pitched transient. */
export function impact(sampleRate: number, duration: number, seed: number, cutoffRange: readonly [number, number],
  pitchRange: readonly [number, number]) {
  const random = generator(seed)
  const data = new Float32Array(Math.floor(sampleRate * duration))
  let crack = 0, rumble = 0, phase = 0
  for (let i = 0; i < data.length; i++) {
    const time = i / sampleRate
    const fall = Math.exp(-time * 3)
    const cutoff = cutoffRange[1] + (cutoffRange[0] - cutoffRange[1]) * fall
    crack += ((random() * 2 - 1) - crack) * pole(cutoff, sampleRate)
    rumble += (crack - rumble) * pole(cutoff * .5, sampleRate)
    const hertz = pitchRange[1] + (pitchRange[0] - pitchRange[1]) * fall
    phase += hertz * 2 * Math.PI / sampleRate
    const thump = Math.sin(phase) * Math.exp(-time * 3.4) * 1.4
    data[i] = (rumble * 3 * Math.exp(-time * 2.6) + thump) * Math.min(1, time / .002)
  }
  return normalize(data, .85, sampleRate * .3)
}

/** High-passed noise with a fluctuating envelope and seeded crackles. */
export function crackle(sampleRate: number, duration: number, seed: number, cutoff: number, rate: number) {
  const random = generator(seed)
  const data = new Float32Array(Math.floor(sampleRate * duration))
  const high = pole(cutoff, sampleRate)
  let smooth = 0, pop = 0
  for (let i = 0; i < data.length; i++) {
    const time = i / sampleRate
    if (random() < rate / sampleRate) pop = .6 + random() * .8
    pop *= Math.exp(-160 / sampleRate)
    const noise = random() * 2 - 1
    smooth += (noise - smooth) * high
    const sputter = .55 + .45 * Math.sin(time * 37 + Math.sin(time * 5.3) * 3)
    data[i] = (noise - smooth) * (sputter + pop) * Math.min(1, time / .03)
  }
  return normalize(data, .32, sampleRate * .05)
}

/** Scatter brief filtered impulses over a soft decaying tone. */
export function granularTap(sampleRate: number, seed: number, frequency: number) {
  const random = generator(seed)
  const grains = Array.from({ length: 6 + Math.floor(random() * 4) },
    () => ({ onset: .004 + random() * .085, level: .35 + random() * .65 }))
  const data = new Float32Array(Math.floor(sampleRate * .15))
  const high = pole(450, sampleRate), low = pole(3_800, sampleRate)
  let smooth = 0, band = 0
  for (let i = 0; i < data.length; i++) {
    const time = i / sampleRate
    const crackle = grains.reduce((sum, { onset, level }) => time < onset ? sum : sum + level * Math.exp((onset - time) * 380), 0)
    const noise = (random() * 2 - 1) * crackle
    smooth += (noise - smooth) * high
    band += (noise - smooth - band) * low
    const jaw = Math.sin(time * frequency * 2 * Math.PI) * Math.exp(-time * 45) * .35
    data[i] = (band + jaw) * Math.min(1, time / .003)
  }
  return normalize(data, .5, sampleRate * .025)
}
