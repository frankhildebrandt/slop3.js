import { mix, smoothstep as smooth } from '../animation/interpolation.js'

interface Precipitation { snow: number, rain: number }
interface Sky { cloud: number, fog: number, rain: number }
interface Times { dry?: number, settle?: number, melt?: number }

/** Reconstruct accumulated snow and wet ground without a frame history. Use seconds since the transition began. */
export function surfaceCover(
  from: Precipitation, to: Precipitation, now: Precipitation & { hail: number }, elapsed: number,
  { dry = 48, settle = 52, melt = 120 }: Times = {},
) {
  const snow = smooth(0, to.snow >= from.snow ? settle : melt, elapsed)
  return {
    snowCover: Math.max(now.snow * .24, mix(from.snow, to.snow, snow), now.hail * .36),
    wetness: Math.max(now.rain, from.rain * (1 - smooth(0, dry, elapsed)), now.hail * .62),
  }
}

/** Visibility of a rainbow opposite a low sun. Supply the vertical component of the unit direction to the sun. */
export function rainbowStrength({ rain, cloud, fog }: Sky, sun: number) {
  const height = smooth(.02, .14, sun) * (1 - smooth(.55, .75, sun))
  return smooth(.08, .3, rain) * (1 - smooth(.42, .7, cloud)) * (1 - smooth(.3, .6, fog)) * height
}
