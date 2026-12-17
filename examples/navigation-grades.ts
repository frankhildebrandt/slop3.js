import { rampEnvelope, terrainGuide, alignRunningGrade } from 'slop3.js/navigation/grades'

export function grade(peak: number, run: number) {
  const points = Array.from({ length: 48 }, (_, i) =>
    ({ x: Math.cos(i * Math.PI / 24) * 55, z: Math.sin(i * Math.PI / 24) * 55 }))
  const terrain = points.map(p => 3 + peak * Math.exp(-p.x * p.x / 400))
  const guide = terrainGuide(points, terrain, 32, run)
  const anchors = points.map((_, i) => i % 24 ? undefined : 5)
  const floor = rampEnvelope(points, [...terrain], 'floor', run)
  return { terrain, floor, route: alignRunningGrade(points, anchors, run, guide) }
}
