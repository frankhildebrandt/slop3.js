import { mix, smooth } from '../animation/interpolation.js'

type Vec3 = [number, number, number]

const REACH = .36
const LANDING_INSET = .45
const MIN_CLIMB = 1.08
const MAX_CLIMB = 2
const TOP_MARGIN = .02
const VERTICAL_TIME = .24
const HORIZONTAL_TIME = .17

type Clear = (position: Vec3) => boolean
interface Landing { axis: 0 | 2; start: Vec3; end: number; top: number }
export interface Climb extends Landing { elapsed: number }

function clearPath(from: Vec3, axis: number, end: number, clear: Clear) {
  const offset = end - from[axis]
  const steps = Math.max(1, Math.ceil(Math.abs(offset) / .12))
  const probe: Vec3 = [...from]
  for (let step = 1; step <= steps; step++) {
    probe[axis] = from[axis] + offset * (step / steps)
    if (!clear(probe)) return false
  }
  return true
}

function findLanding(start: Vec3, base: number, axis: 0 | 2, direction: number, clear: Clear): Landing | undefined {
  const edge: Vec3 = [...start]
  edge[axis] += direction * REACH
  if (clear(edge)) return
  const end = edge[axis] + direction * LANDING_INSET
  const candidate: Vec3 = [...edge]
  candidate[axis] = end
  let lower = base + MIN_CLIMB
  let upper = base + MAX_CLIMB + TOP_MARGIN
  candidate[1] = lower
  if (clear(candidate)) return
  candidate[1] = upper
  if (!clear(candidate)) return
  for (let step = 0; step < 12; step++) {
    candidate[1] = (lower + upper) / 2
    if (clear(candidate)) upper = candidate[1]
    else lower = candidate[1]
  }
  if (upper > base + MAX_CLIMB + .003) return
  const raised: Vec3 = [start[0], upper + TOP_MARGIN, start[2]]
  if (!clearPath(start, 1, raised[1], clear) || !clearPath(raised, axis, end, clear)) return
  return { axis, start: [...start], end, top: upper }
}

/** Find a landing above jump height along the body's faster horizontal axis first. */
export function findClimb(start: Vec3, base: number, dx: number, dz: number, clear: Clear): Climb | undefined {
  const axes = (Math.abs(dx) > Math.abs(dz) ? [[0, dx], [2, dz]] : [[2, dz], [0, dx]]) as [0 | 2, number][]
  for (const [axis, speed] of axes) {
    if (Math.abs(speed) < .35) continue
    const landing = findLanding(start, base, axis, Math.sign(speed), clear)
    if (landing) return { ...landing, elapsed: 0 }
  }
}

/** Advance elapsed seconds in place and return a vertical rise followed by horizontal motion. */
export function climbFrame(climb: Climb, dt: number) {
  const elapsed = climb.elapsed += dt
  const rise = smooth(elapsed / VERTICAL_TIME)
  const cross = smooth((elapsed - VERTICAL_TIME) / HORIZONTAL_TIME)
  return {
    y: mix(climb.start[1], climb.top + TOP_MARGIN, rise),
    horizontal: mix(climb.start[climb.axis], climb.end, cross),
    finished: elapsed >= VERTICAL_TIME + HORIZONTAL_TIME,
  }
}
