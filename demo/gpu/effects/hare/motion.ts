import { findPath } from 'slop3.js/navigation/walk'
import { supportHeight } from 'slop3.js/navigation/footing'
import { HorizontalImpulse } from 'slop3.js/physics/impulse'
import { findClimb, climbFrame } from 'slop3.js/physics/ledge'
import type { Animation } from '../miniature.js'
import type { XYZ } from '../model.js'

function crossing(step: number, reach: number) {
  const height = 1.19 + step * .69
  const stand = (x: number, z: number, y: number) => {
    if (x < 0 || x > 4 || Math.abs(z) > 1 || (x === 2 && z !== (reach < .5 ? 1 : -1))) return
    const h = x === 4 ? height : .22 * (x % 2)
    return supportHeight(y, 2, k => k === 0 ? h : undefined, () => true)
  }
  const start: XYZ = [.5, 0, .5]
  const path = findPath(stand, start, [4.5, height, .5], { center: start, radius: 5 })!
  return [start, ...path].map(([x, y, z]): XYZ => [x - 2.5, y * .286, (z - .5) * (.41 + .54 * reach)])
}

/** Project the walking route onto four hops. The final stone requires a two-stage climb. */
export const animate: Animation = () => {
  const impulse = new HorizontalImpulse({ ground: .15, air: .57, rest: .003 })
  let last = '', stones: XYZ[] = []
  return (data, values, time) => {
    const key = values[11] + ':' + values[9]
    if (key !== last) {
      stones = crossing(values[11], values[9])
      last = key
      for (let i = 0; i <= 4; i++) {
        const node = stones.find(([x]) => x === i - 2)!
        data.set(node, 8 + 4 * i)
      }
    }
    const progress = Math.min(3.999, Math.max(0, values[8] * 4 + .147 * Math.sin(time * 2)))
    const i = Math.floor(progress), t = progress - i
    const a = data.slice(8 + i * 4, 11 + i * 4), b = data.slice(12 + i * 4, 15 + i * 4)
    impulse.reset()
    impulse.push(1.13 + values[10] * 1.52, 0)
    const [thrust] = impulse.step(t * .623, false)
    const climb = findClimb([.8, 0, 0], 0, 1, 0, ([x,y]) => x < 1 || y >= 1.19 + values[11] * .69)
    const at = i === 3 && climb ? climbFrame(climb, t * .41) : undefined
    const arc = Math.sin(t * Math.PI)
    const u = at ? (at.horizontal - .8) / .81 : t + .5 * thrust * arc
    const y = at ? at.y * .286 * (1 - .166 * t) : (b[1] - a[1]) * u
    data.set([a[0] + u, .081 + a[1] + y + arc * (.314 + .673 * thrust), a[2] + (b[2] - a[2]) * u, t])
    data.set([b[2] - a[2], arc, thrust, i], 4)
  }
}
