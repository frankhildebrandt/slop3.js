import { RealFft } from 'slop3.js/audio/fft'

/** Split a chord of two sines back into one magnitude per frequency bin. */
export function dyad(low: number, high: number) {
  const rate = 22050, fft = new RealFft(512)
  const samples = Float32Array.from({ length: fft.size }, (_, i) =>
    .5 * Math.sin(2 * Math.PI * low * i / rate) + .3 * Math.sin(2 * Math.PI * high * i / rate))
  fft.transform(samples)
  const magnitudes = Array.from(fft.real, (_, bin) => fft.magnitude(bin) * 2 / fft.size)
  return { samples, magnitudes, binHz: rate / fft.size }
}
