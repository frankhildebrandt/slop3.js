import { hashAt } from '../materials/hash.js'

const LIGHTNING_INTERVAL = 8
const SHEET_INTERVAL = 5
type Strength = (seconds: number) => number

export interface Flash {
  flash: number
  lightningBearing?: number
  thunder?: number
}

/** Sample a brief discharge and a later thunder event keyed to its integer slot. */
export function stormFlash(seed: number, time: number, storm: Strength, cloud: Strength): Flash {
  const strikes = Math.floor(time / LIGHTNING_INTERVAL)
  const strikeTime = strikes * LIGHTNING_INTERVAL + 1.1 + 3.4 * hashAt(strikes, 13, 0, seed)
  const strikeAge = time - strikeTime
  const delay = .65 + hashAt(strikes, 14, 0, seed) * 1.45
  const storms = storm(strikeTime)
  const lightning = storms > .28 && hashAt(strikes, 15, 0, seed) < storms * .73
  if (!lightning) return sheetFlash(seed, time, cloud)
  if (strikeAge >= 0 && strikeAge < .3) {
    return { flash: Math.exp(-strikeAge * 13) * storms, lightningBearing: hashAt(strikes, 20, 0, seed) * Math.PI * 2 }
  }
  if (strikeAge >= delay && strikeAge < delay + .45) return { flash: 0, thunder: strikes }
  return { flash: 0 }
}

/** Silent double pulse inside a distant cloud bank. */
function sheetFlash(seed: number, time: number, cloud: Strength): Flash {
  const slot = Math.floor(time / SHEET_INTERVAL)
  const start = slot * SHEET_INTERVAL + .4 + 2.6 * hashAt(slot, 31, 0, seed)
  const age = time - start
  const sheet = cloud(start)
  if (sheet < .2 || hashAt(slot, 32, 0, seed) > sheet * .8 || age < 0 || age > .9) return { flash: 0 }
  const pulse = Math.exp(-age * 9) + .6 * Math.exp(-Math.abs(age - .32) * 18)
  return { flash: pulse * sheet * .62, lightningBearing: hashAt(slot, 33, 0, seed) * Math.PI * 2 }
}
