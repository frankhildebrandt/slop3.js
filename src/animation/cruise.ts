/** Normalized end speeds between which a cubic leg keeps accelerating, or braking, the whole way. */
const STEADY_LEG = [1.5, 3] as const

/** Bound speed or duration given the other so a cubic leg accelerates or brakes monotonically. */
export function steadyLeg(planned: number, distance: number, given: number) {
  return Math.min(STEADY_LEG[1] * distance / given, Math.max(STEADY_LEG[0] * distance / given, planned))
}

/** Select a cruise speed compatible with equal departure and approach distances. */
export function cruiseSpeed(planned: number, distance: number, departureSeconds: number, approachSeconds: number) {
  return Math.max(steadyLeg(planned, distance, departureSeconds), steadyLeg(planned, distance, approachSeconds))
}

/** A cubic leg with matching speed at the join to the open-sea leg. */
export function travel(t: number, launch: number, finish: number) {
  return t * (launch + t * (3 - 2 * launch - finish + t * (launch + finish - 2)))
}
