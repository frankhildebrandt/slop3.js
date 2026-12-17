type ChartPoint = [number, number]

export function chartDistance([x, z]: ChartPoint, [destinationX, destinationZ]: ChartPoint) {
  return Math.hypot(destinationX - x, destinationZ - z)
}

/** Round an east/south direction to clockwise compass degrees. */
export function courseFrom([east, south]: ChartPoint) {
  return (Math.round(Math.atan2(east, -south) * 180 / Math.PI) + 360) % 360
}

/** Move by distance along a bearing and then sideways to starboard. */
export function pointOnCourse([x, z]: ChartPoint, course: number, distance: number, sideways = 0): ChartPoint {
  const radians = course * Math.PI / 180
  const east = Math.sin(radians), north = Math.cos(radians)
  return [x + east * distance + north * sideways, z - north * distance + east * sideways]
}
