import { AxisSweep } from 'slop3.js/physics/sweep'

export function climbStairs(distance: number, rise: number) {
  const feet: [number, number, number] = [0, 0, 0]
  const sweep = new AxisSweep(([x, y]) => y >= Math.floor(x) * rise, .51)
  const blocked = sweep.move(feet, 0, distance, true)
  return { feet, blocked, climbed: sweep.stairRise }
}
