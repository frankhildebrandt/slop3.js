import { Euler, Matrix4, Quaternion, Vector3 } from 'three'
import { twoBone } from '../animation/two-bone.js'

type Triple = [number, number, number]

export interface LegRig {
  hipsHeight: number
  upperLegLength: number
  lowerLegLength: number
  ankleHeight: number
  outsoleCenterZ: number
  outsoleDepth: number
  margin?: number
}

export interface LegPose {
  side: -1 | 1
  thigh: Triple
  shin: Triple
  foot: Triple
}

export interface StrideFit {
  hipOffset: number
  footSize: number
}

/** Place the lowest part of the rolling sole, then solve the two links to its ankle. */
export function solveStrideLeg(rig: LegRig, limb: LegPose, pose: { torso: Triple, offset: Triple },
  fit: StrideFit, rise: number, reach: number, pitch: number) {
  const { hipsHeight, upperLegLength, lowerLegLength, ankleHeight, outsoleCenterZ, outsoleDepth } = rig
  const euler = new Euler()
  const pelvis = new Quaternion().setFromEuler(euler.set(...pose.torso, 'YXZ'))
  const foot = new Quaternion().setFromEuler(euler.set(pitch, limb.thigh[1], 0, 'YXZ'))
  const hipX = limb.side * fit.hipOffset
  const contactZ = outsoleCenterZ + Math.sign(pitch) * outsoleDepth * .5 * fit.footSize
  const sole = new Vector3(0, -ankleHeight, contactZ).applyQuaternion(foot)
  const hip = new Vector3(hipX, 0, 0).applyQuaternion(pelvis)
    .add(new Vector3(...pose.offset)).add(new Vector3(0, hipsHeight, 0))
  const ankleFromHip = new Vector3(hipX, rise - sole.y, reach + contactZ - sole.z)
    .sub(hip).applyQuaternion(pelvis.clone().invert())
  const { bend, offset: thighAngle } = twoBone(upperLegLength, lowerLegLength, ankleFromHip.length(), rig.margin ?? 0)
  const down = ankleFromHip.normalize()
  if (!down.lengthSq()) down.set(0, -1, 0)
  const right = new Vector3(0, 0, 1).cross(down).normalize()
  if (!right.lengthSq()) right.set(1, 0, 0)
  const forward = new Vector3().crossVectors(down, right)
  const upThigh = down.multiplyScalar(-Math.cos(thighAngle)).addScaledVector(forward, -Math.sin(thighAngle))
  const thighForward = new Vector3().crossVectors(right, upThigh)
  const thigh = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(right, upThigh, thighForward))
  euler.setFromQuaternion(thigh)
  limb.thigh = [euler.x, euler.y, euler.z]
  limb.shin[0] = bend

  const shin = new Quaternion().setFromEuler(euler.set(bend, 0, 0, 'YXZ'))
  const footLocal = pelvis.multiply(thigh).multiply(shin).invert().multiply(foot)
  euler.setFromQuaternion(footLocal)
  limb.foot = [euler.x, euler.y, euler.z]
}
