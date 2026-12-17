import { torchFlame } from 'slop3.js/three/torch'

export function candle(seed: number) {
  const clock = { value: 0 }
  return { flame: torchFlame(seed, clock), clock }
}
