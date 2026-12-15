type Point = readonly [number, number]
interface Weather { east: number, south: number, wind: number, rain: number, storms: number }

export interface SeaState {
  direction: Point
  phase: Point
  windOffset: Point
  offshoreWindOffset?: Point
  swell: number
  chop: number
  foam: number
  storm: number
}

const TAU = Math.PI * 2
const NO_OFFSET: Point = [0, 0]
const clamp = (n: number) => Math.max(0, Math.min(1, n))

/** Wind drives the swell and heavy rain adds short, breaking waves. */
export function seaState({ east, south, wind, rain, storms }: Weather, time: number, height = 1): SeaState {
  const strength = Math.hypot(east, south)
  const direction: Point = strength > .003 ? [east / strength, south / strength] : [1, 0]
  const exposure = clamp((wind - .17) / .77)
  const downpour = clamp((rain - .35) / .45)
  const storm = clamp(Math.max(storms, downpour * .65))
  const chop = clamp(exposure * .87 + downpour * .36 + storms * .18)
  return {
    direction, phase: [time * .99 % TAU, time * 1.56 % TAU], windOffset: NO_OFFSET,
    swell: chop * height, chop, foam: clamp((chop - .26) / .74) ** 1.1, storm,
  }
}
