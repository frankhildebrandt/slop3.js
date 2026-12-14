import { bakeFinish, octaves, streaks, tileNoise, weave } from './bake-finish.js'

/** Soft mottling with warm shifts and shallow pores. */
export function skinFinish(size = 128) {
  const skinMottle = octaves(3, 4, 8)
  const skinPores = tileNoise(64, 7)
  const skinLines = octaves(11, 16, 32)
  return bakeFinish(size, {
    tone: (x, y) => [(skinMottle(x, y) - .5) * .08 - Math.max(0, .8 - skinPores(x, y)) * .08, (skinMottle(y, x) - .5) * .1],
    height: (x, y) => .3 * skinLines(x, y) - Math.max(0, .76 - skinPores(x, y)) * .8,
    normalScale: .07, roughness: .6, density: 4,
  })
}

/** Over-under twill with irregular yarn thickness. */
export function clothFinish(size = 128) {
  const clothSlub = octaves(31, 8, 16)
  return bakeFinish(size, {
    tone: (x, y) => [(weave(x, y) - .7) * .18 + (clothSlub(x, y) - .5) * .12, 0],
    height: (x, y) => weave(x, y) * .7 + clothSlub(x, y) * .3,
    normalScale: .45, roughness: .9, density: 14,
  })
}

/** Long grain interspersed with raised knots. */
export function woodFinish(size = 128) {
  const grain = streaks(61, 16, 48)
  const knots = tileNoise(5, 67)
  return bakeFinish(size, {
    tone: (x, y) => [(grain(x, y) - .5) * .34 - Math.max(0, knots(x, y) - .8) * .5, 0],
    height: (x, y) => grain(x, y) + Math.max(0, knots(x, y) - .8) * 1.5,
    normalScale: .55, roughness: .84, density: 9,
  })
}

/** Brushed highlights over broad shallow dents. */
export function metalFinish(size = 128) {
  const brushed = streaks(53, 64)
  const metalDents = octaves(59, 6, 12)
  return bakeFinish(size, {
    tone: (x, y) => [(brushed(x, y) - .5) * .16 + (metalDents(x, y) - .5) * .1, 0],
    height: (x, y) => brushed(x, y) * .3 + metalDents(x, y) * .7,
    normalScale: .3, roughness: .4, metalness: .34, density: 6,
  })
}

/** Fine vertical strands in uneven clumps. */
export function hairFinish(size = 128) {
  const strands = streaks(19, 32, 64)
  const hairClumps = tileNoise(6, 23)
  return bakeFinish(size, {
    tone: (x, y) => [(strands(x, y) - .5) * .46 + (hairClumps(x, y) - .5) * .16, 0],
    height: (x, y) => strands(x, y) + hairClumps(x, y) * .4,
    normalScale: .9, roughness: .5, density: 9,
  })
}

/** Fine grain broken up by shallow cells. */
export function leatherFinish(size = 128) {
  const leatherGrain = octaves(41, 12, 24)
  const leatherCells = tileNoise(20, 47)
  return bakeFinish(size, {
    tone: (x, y) => [(leatherGrain(x, y) - .5) * .2 - Math.max(0, .3 - leatherCells(x, y)) * .3, 0],
    height: (x, y) => leatherGrain(x, y) * .6 + Math.min(.4, leatherCells(x, y)),
    normalScale: .5, roughness: .7, density: 8,
  })
}

/** Low-contrast tint with a softly rough surface. */
export function matteFinish(size = 128) {
  const skinMottle = octaves(3, 4, 8)
  const skinLines = octaves(11, 16, 32)
  return bakeFinish(size, {
    tone: (x, y) => [(skinMottle(x, y) - .5) * .06, 0],
    height: skinLines,
    normalScale: .12, roughness: .82, density: 6,
  })
}
