import { StopCycle } from 'slop3.js/animation/stop-cycle'
import { Travel } from 'slop3.js/animation/travel'
import { Path2 } from 'slop3.js/geometry/path'

/** Keep the engine in shot. Each coach samples its own tangent at a fixed track distance behind it. */
export function railway() {
  const poses = new Float32Array(24)
  let lastGrade = -1, lastDwell = -1
  let path: Path2, leg: Travel, cycle: StopCycle<number>
  return (time: number, phase: number, dwell: number, grade: number) => {
    if (lastGrade !== grade) {
      path = new Path2(Array.from({ length: 211 }, (_, i) => {
        const x = (i - 125) / 50
        return [x, .12 * grade * x - .047 * Math.cos(x * 1.96)]
      }))
      leg = new Travel(path.offsets[185] - path.offsets[65], { speed: .46, acceleration: .29 })
      lastGrade = grade
      lastDwell = -1
    }
    if (lastDwell !== dwell) {
      cycle = new StopCycle([0, 1].map(id => ({ id, travel: leg.duration, dwell: .46 + dwell * 2.5 })))
      lastDwell = dwell
    }
    const { id, elapsed } = cycle.at(time + 6.28 * phase)
    const distance = id ? path.offsets[185] - leg.at(elapsed) : path.offsets[65] + leg.at(elapsed)
    const head = path.at(distance)
    poses[0] = .78 * head.x - .19
    poses[1] = head.y + .064
    poses[2] = distance
    poses[3] = elapsed
    for (let i = 0; i < 5; i++) {
      const at = distance - .282 * i
      const p = path.at(at), a = path.at(at - .104), b = path.at(at + .104)
      const yaw = Math.atan2(b.y - a.y, b.x - a.x)
      const k = 4 * i + 4
      poses[k] = p.x - poses[0]
      poses[k + 1] = p.y - poses[1]
      poses[k + 2] = Math.cos(yaw)
      poses[k + 3] = Math.sin(yaw)
    }
    return poses
  }
}
