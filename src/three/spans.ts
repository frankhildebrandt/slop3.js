import { BoxGeometry, CylinderGeometry, Quaternion, Vector3 } from 'three'

function span(a: Vector3, b: Vector3, axis: Vector3) {
  const delta = b.clone().sub(a)
  const length = delta.length()
  if (!length || !Number.isFinite(length)) throw new RangeError('Expected two distinct, finite endpoints.')
  const rotation = new Quaternion().setFromUnitVectors(axis, delta.normalize())
  return { length, rotation, center: a.clone().lerp(b, .5) }
}

/** Capped cylinder along a segment. The caller owns the returned geometry. */
export function rodBetween(a: Vector3, b: Vector3, radius: number, sides = 6) {
  if (!(radius > 0 && Number.isFinite(radius)) || !Number.isSafeInteger(sides) || sides < 3) {
    throw new RangeError('Expected a positive radius and at least three sides.')
  }
  const { length, rotation, center } = span(a, b, new Vector3(0, 1, 0))
  return new CylinderGeometry(radius, radius, length, sides)
    .applyQuaternion(rotation).translate(center.x, center.y, center.z)
}

/** Align local +X with the span and split any extra length evenly between the ends. */
export function beamBetween(a: Vector3, b: Vector3, width: number, thickness: number, extension = 0) {
  if (!(width > 0 && thickness > 0 && extension >= 0) || !Number.isFinite(width + thickness + extension)) {
    throw new RangeError('Expected positive dimensions and nonnegative extension.')
  }
  const { length, rotation, center } = span(a, b, new Vector3(1, 0, 0))
  return new BoxGeometry(length + extension, thickness, width)
    .applyQuaternion(rotation).translate(center.x, center.y, center.z)
}
