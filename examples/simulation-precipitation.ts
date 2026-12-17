import { surfaceCover, rainbowStrength } from 'slop3.js/simulation/precipitation'

export function shower(progress: number) {
  const from = { snow: .7, rain: 0 }, to = { snow: 0, rain: .6 }
  const now = { snow: .7 * (1 - progress), rain: .6 * progress, hail: 0, cloud: .5, fog: .2 }
  return { ...surfaceCover(from, to, now, progress * 120), bow: rainbowStrength(now, .3) }
}
