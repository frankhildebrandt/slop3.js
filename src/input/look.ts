type Vec3 = [number, number, number]

export interface LookAngles { yaw: number; pitch: number }

/** Write the unit view direction of a pose into `out` and return it. */
export function viewDirection({ yaw, pitch }: LookAngles, out: Vec3): Vec3 {
  out[0] = -Math.sin(yaw) * Math.cos(pitch)
  out[1] = Math.sin(pitch)
  out[2] = -Math.cos(yaw) * Math.cos(pitch)
  return out
}

/** Apply raw mouse deltas to a pose. Sensitivity is radians per pixel. */
export function turnLook(pose: LookAngles, dx: number, dy: number, sensitivity: number, limit = 1.55) {
  pose.yaw = (pose.yaw - dx * sensitivity) % (Math.PI * 2)
  pose.pitch = Math.max(-limit, Math.min(limit, pose.pitch - dy * sensitivity))
}

/** Rotate input from local space into world speed, preserving analogue input below unit length. */
export function movementAxes(yaw: number, input: { forward: number, strafe: number }, speed: number) {
  const length = Math.max(1, Math.hypot(input.forward, input.strafe))
  const forward = input.forward * speed / length
  const strafe = input.strafe * speed / length
  const east = strafe * Math.cos(yaw) - forward * Math.sin(yaw)
  const south = -forward * Math.cos(yaw) - strafe * Math.sin(yaw)
  return { east, south }
}
