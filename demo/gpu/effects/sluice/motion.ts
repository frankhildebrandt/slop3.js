import type { Animation } from '../miniature.js'
import { tank } from './tank.js'

export const animate: Animation = () => {
  let key = ''
  return (data, values, time) => {
    const valve = Math.round(values[8] * 5), head = 4.3 + 3.48 * values[9]
    const depth = Math.round(1 + 4 * values[10])
    const steps = Math.floor((time * 3.6 + 13 * values[3]) % 33)
    const next = [valve, head, depth, steps].join('/')
    data.set([valve, head, depth, values[11]])
    if (next === key) return
    key = next
    data.set(tank(valve, head, depth, steps), 4)
  }
}
