import { iris } from 'slop3.js/geometry/iris'

/** Set the clear area of a camera stop as a fraction of its fully open area. */
export function cameraStop(transmission: number, blades = 9) {
  const opening = Math.sqrt(transmission)
  return iris(blades, 1, opening)
}
