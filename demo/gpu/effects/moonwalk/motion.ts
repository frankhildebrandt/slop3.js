import { Group, Vector3 } from 'three'
import { solveStrideLeg, type LegPose } from 'slop3.js/three/stride-leg'
import { armReach } from 'slop3.js/three/arm-reach'
import { PoseTracks } from 'slop3.js/three/pose-tracks'
import { FootfallClock } from 'slop3.js/audio/footfalls'
import type { Animation } from '../miniature.js'

const rig = { hipsHeight: .939, upperLegLength: .45, lowerLegLength: .45, ankleHeight: .102, outsoleCenterZ: .06, outsoleDepth: .445 }
const fit = { hipOffset: .223, footSize: 1 }

function sleeve(x: number) {
  const root = new Group(), arm = new Group(), forearm = new Group(), hand = new Group()
  arm.position.set(x, 1.449, 0)
  hand.position.y = forearm.position.y = -.4
  root.add(arm)
  arm.add(forearm)
  forearm.add(hand)
  const reach = armReach(arm, forearm, .4, new Vector3(.14, -.6, 0))
  const elbow = new Vector3(), wrist = new Vector3(), grip = new Vector3()
  return (data: Float32Array, at: number, x: number, y: number) => {
    reach(grip.set(x, y, 0))
    forearm.getWorldPosition(elbow)
    hand.getWorldPosition(wrist)
    data.set([arm.position.x, arm.position.y, 0, Math.atan2(elbow.x - arm.position.x, arm.position.y - elbow.y)], at)
    data.set([elbow.x, elbow.y, 0, Math.atan2(wrist.x - elbow.x, elbow.y - wrist.y)], at + 4)
    return wrist
  }
}

/** Solve both boots and gloves against the same animated contact points. */
export const animate: Animation = () => {
  const left = sleeve(-.433), right = sleeve(.433)
  const flag = new PoseTracks(2, 64, t => .18 * Math.sin(t * Math.PI * 2))
  const clock = new FootfallClock()
  return (data, values, time) => {
    const phase = values[8] * Math.PI * 1.667 + time * 2.4
    const bob = .073 * Math.cos(phase) ** 2
    data.set([bob, phase, 0, 0])
    for (const side of [-1, 1] as const) {
      const leg: LegPose = { side, thigh: [0, 0, 0], shin: [0, 0, 0], foot: [0, 0, 0] }
      const lift = Math.max(0, side * Math.cos(phase))
      solveStrideLeg(rig, leg, { torso: [0, 0, 0], offset: [0, bob, 0] }, fit, .237 * lift,
        side * .314 * Math.sin(phase), .213 * lift)
      const x = side * fit.hipOffset, hip = rig.hipsHeight + bob
      const a = leg.thigh[0], b = a + leg.shin[0]
      const along = (t: number) => -.45 * Math.sin(t), down = (t: number) => -.45 * Math.cos(t)
      data.set([x, hip, 0, a, x, hip + down(a), along(a), b,
        x, hip + down(a) + down(b), along(a) + along(b), b + leg.foot[0]], side < 0 ? 4 : 16)
    }
    left(data, 28, -.593 + .112 * Math.cos(phase), .725)
    const wrist = right(data, 36, .86 + .297 * values[9], 1.277 + .279 * values[9])
    const sample = (time % 2) * 32, k = Math.floor(sample)
    const tilt = (flag.poses[k] + (flag.poses[k+1] - flag.poses[k]) * (sample - k)) * values[10]
    data.set([wrist.x, wrist.y, wrist.z, tilt - .163 * values[10]], 44)
    clock.reset()
    let stamps = 0
    for (let i = 0; i < 48; i++) if (clock.update('ground', .04 + .174 * values[11], 0)) stamps++
    data.set([stamps, values[11], 0, 0], 48)
  }
}
