import { solveStrideLeg, type LegPose } from 'slop3.js/three/stride-leg'

export function step(rise: number, reach: number, pitch: number) {
  const rig = { hipsHeight: 1, upperLegLength: .5, lowerLegLength: .5, ankleHeight: .1, outsoleCenterZ: .03, outsoleDepth: .28 }
  const leg: LegPose = { side: 1, thigh: [0, 0, 0], shin: [0, 0, 0], foot: [0, 0, 0] }
  solveStrideLeg(rig, leg, { torso: [0, 0, 0], offset: [0, 0, 0] }, { hipOffset: .17, footSize: 1 }, rise, reach, pitch)
  return leg
}
