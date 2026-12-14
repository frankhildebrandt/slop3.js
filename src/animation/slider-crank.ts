/** Track the rotating pin and a slider on the positive Y axis, with tilt measured from vertical. */
export function sliderCrank(radius: number, length: number) {
  if (!(radius > 0 && length > radius && Number.isFinite(length ** 2))) {
    throw new RangeError('Expected a positive crank radius and a longer connecting rod.')
  }
  return (angle: number) => {
    const reach = radius * Math.cos(angle), lift = radius * Math.sin(angle)
    const height = lift + Math.sqrt(length ** 2 - reach ** 2)
    return { reach, lift, height, tilt: Math.atan2(reach, height - lift) }
  }
}
