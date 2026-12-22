import { venetianBlind } from 'slop3.js/animation/venetian-blind'

const shade = venetianBlind(12, 22, 3)

/** Open a coastal lookout twice a minute. Sample any point in the cycle. */
export function lookout(seconds: number, tilt: number) {
  const lift = .5 - .5 * Math.cos(seconds * Math.PI / 15)
  const { rail, slat } = shade(lift, tilt)
  const rows = Array.from({ length: 12 }, (_, i) => slat(i))
  return { rail, rows }
}
