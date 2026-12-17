import { generator, normalize, pole, sweep } from 'slop3.js/audio/signal'

export function whoosh(seed: number, cutoff: number) {
  const rate = 22050, random = generator(seed), alpha = pole(cutoff, rate)
  let filtered = 0
  const samples = Float32Array.from({ length: 4410 }, (_, i) => {
    filtered += (random() * 2 - 1 - filtered) * alpha
    return filtered + .24 * sweep(i / rate, 510, 80, 14)
  })
  return normalize(samples, .6, 800)
}
