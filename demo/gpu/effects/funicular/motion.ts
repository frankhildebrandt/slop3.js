import { spanPoint } from 'slop3.js/geometry/cable'
import { travel } from 'slop3.js/animation/cruise'
import { mix, smooth } from 'slop3.js/animation/interpolation'
import { noise } from 'slop3.js/terrain/noise'
import type { Animation } from '../miniature.js'

/** Sample the cable in world space. Keep the two towers and the rollers on the same parabola. */
export const animate: Animation = () => {
  const valley = [-4.48, .19, 0] as [number, number, number]
  const crest = [4.48, 1.31, 0] as [number, number, number]
  return (data, values, time) => {
    const sag = { ratio: mix(.025, .115, smooth(values[10])), maximum: 1.4 }
    const t = travel(values[8], .25 + 1.43 * values[9], 1)
    const car = spanPoint(valley, crest, .216 + t * .568 + .016 * Math.sin(time * .65), sag)
    data.set([car[0], car[1], .125 + car[0] * sag.ratio / 1.12, sag.ratio])
    if (data[4] === values[11] && data[5]) return
    data.set([values[11], 1, 0, 0], 4)
    for (let i = 0; i < 64; i++) {
      const row = (k: number) => noise(i * .15, k, 21) * .29 + .052 * noise(i, k, 82)
      data.set([row(1), row(2), row(3), row(4) * .79 - .072 * values[11]], 8 + i * 4)
    }
  }
}
