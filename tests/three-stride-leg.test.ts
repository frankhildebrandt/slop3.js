import { expect, test } from 'vitest'
import { solveStrideLeg, type LegPose } from '../src/three/stride-leg.js'

test('match a planted rolling sole and keep a vertical and a folded leg finite', () => {
  const rig = { hipsHeight: 1, upperLegLength: .5, lowerLegLength: .5, ankleHeight: .1, outsoleCenterZ: 0, outsoleDepth: .24 }
  for (const height of [0, .9, .2]) {
    const limb: LegPose = { side: 1, thigh: [0, 0, 0], shin: [0, 0, 0], foot: [0, 0, 0] }
    solveStrideLeg(rig, limb, { torso: [0, 0, 0], offset: [0, 0, 0] }, { hipOffset: .15, footSize: 1 }, height, 0, 0)
    const [upper] = limb.thigh
    const [knee] = limb.shin
    expect(1 - .5 * Math.cos(upper) - .5 * Math.cos(upper + knee) - .1).toBeCloseTo(height)
    expect([...limb.thigh, ...limb.shin, ...limb.foot].every(Number.isFinite)).toBe(true)
  }
})
