import { surfaceCover } from 'slop3.js/simulation/precipitation'
import { stormFlash } from 'slop3.js/simulation/lightning'
import { PhaseChoices } from 'slop3.js/simulation/phase-choices'
import { expandedRelief, rockTerraces } from 'slop3.js/terrain/relief'
import type { Animation } from '../miniature.js'

export const animate: Animation = () => {
  const cloud = new PhaseChoices([['mist', 2], ['squall', 4], ['thick', 1]], 317)
  let gain = -1
  return (data, values, time) => {
    const rain = values[8]
    const sky = { rain, snow: 0, hail: 0 }
    const cover = surfaceCover({ rain: .33, snow: 1 }, sky, sky, rain * 120)
    const wind = .19 + .785 * values[9]
    const strike = stormFlash(4, time + 4.09, () => wind, () => .9)
    const layer = cloud.at(Math.floor(8 * values[10] + time / 12))
    data.set([cover.snowCover, cover.wetness, strike.flash, strike.lightningBearing ?? 0])
    data.set([wind, layer === 'mist' ? .19 : layer === 'thick' ? .84 : .57, values[10], 0], 4)
    if (gain === values[11]) return
    gain = values[11]
    for (let i = 0; i < 31; i++) {
      const t = i * 2.4, r = Math.sqrt(i / 30), x = Math.cos(t) * r, z = Math.sin(t) * r
      const h = expandedRelief([0, 1, 0, 0, 'grove', .53 + gain], x * 41, z * 39, .041 * Math.sin(i), 0, 0)
      data.set([1.397*x, -.849 - rockTerraces(1.13-h, .123) * .412, z * .961, h], 8 + i * 4)
    }
  }
}
