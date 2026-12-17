import { Quaternion, Vector3, type Object3D } from 'three'

const rest = new Vector3(0, -1, 0)

/** Aim two rigid links along their local negative Y axis. Reuse scratch space across frames. */
export function armReach(arm: Object3D, forearm: Object3D, forearmLength: number, bend: Vector3, margin = .003) {
  if (!(forearmLength > 0 && margin >= 0 && Number.isFinite(forearmLength + margin))) {
    throw new RangeError('Expected positive forearm length and non-negative reach margin.')
  }
  const shoulder = new Vector3(), axis = new Vector3(), elbow = new Vector3(), pole = new Vector3(), target = new Vector3()
  const parent = new Quaternion(), scale = new Vector3()
  return (grip: Vector3) => {
    if (!arm.parent) return
    arm.getWorldPosition(shoulder)
    const linkScale = arm.getWorldScale(scale).y
    const upper = forearm.position.length() * linkScale
    const lower = forearmLength * linkScale
    axis.copy(grip).sub(shoulder)
    const length = axis.length()
    if (length < .001 || upper <= margin || lower <= margin) return
    axis.multiplyScalar(1 / length)
    const reach = Math.min(upper + lower - margin, Math.max(Math.abs(upper - lower) + margin, length))
    const along = (upper ** 2 - lower ** 2 + reach ** 2) / (2 * reach)
    arm.parent.getWorldQuaternion(parent)
    pole.copy(bend).applyQuaternion(parent)
    pole.addScaledVector(axis, -pole.dot(axis)).normalize()
    if (!pole.lengthSq()) {
      pole.set(Math.abs(axis.x) < .9 ? 1 : 0, Math.abs(axis.x) < .9 ? 0 : 1, 0)
      pole.addScaledVector(axis, -pole.dot(axis)).normalize()
    }
    elbow.copy(axis).multiplyScalar(along).addScaledVector(pole, Math.sqrt(Math.max(0, upper ** 2 - along ** 2)))
    arm.quaternion.setFromUnitVectors(rest, target.copy(elbow).normalize().applyQuaternion(parent.invert()))
    arm.getWorldQuaternion(parent)
    target.copy(axis).multiplyScalar(reach).sub(elbow).normalize().applyQuaternion(parent.invert())
    forearm.quaternion.setFromUnitVectors(rest, target)
  }
}
