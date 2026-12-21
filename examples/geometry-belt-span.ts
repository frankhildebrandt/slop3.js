import { beltSpan, type Pulley } from 'slop3.js/geometry/belt-span'

/** One moving guide wheel, with both runs of an open belt. */
export function beltDrive(radius: number, lift: number) {
  const driver: Pulley = [-145, 0, 94]
  const guide: Pulley = [145, -lift, radius]
  const top = beltSpan(driver, guide, -1)
  const bottom = beltSpan(driver, guide, 1)
  return { driver, guide, top, bottom }
}
