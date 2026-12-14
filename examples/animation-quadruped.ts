import { Quadruped } from 'slop3.js/animation/quadruped'

const pose = new Quadruped()

export function stride(turns: number, gait = 1, weight = 1) {
  return pose.sample(turns * 2 * Math.PI, gait, weight)
}
