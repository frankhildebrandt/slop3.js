import { DoubleTap } from 'slop3.js/input/buttons'
import { HoldCycle } from 'slop3.js/input/hold'
import { QuestLog } from 'slop3.js/simulation/quests'
import { FixedStep } from 'slop3.js/simulation/step'
import type { Animation } from '../miniature.js'

/** Replay a button gesture from the start on each seek, including backward scroll. */
export const animate: Animation = () => {
  const pair = new DoubleTap(300)
  const hold = new HoldCycle(1.05, .113, .111)
  let last = ''
  return (data, values, time) => {
    data[8] = time
    const key = Array.from(values.subarray(8, 12)).join('/')
    if (key === last) return
    last = key
    pair.reset()
    pair.press(0)
    const boost = pair.press(41 + values[9] * 504)
    const quest = new QuestLog({ quests: 1, objectives: 8, tally: 8 })
    quest.accept('seal')
    hold.stop()
    const ticks = new FixedStep(1 / (8 + 83 * values[11]), 120)
    let opened = 0
    ticks.advance(values[8], dt => {
      if (hold.step(dt, true) !== 'pulse') return
      if (opened < 8) quest.mark('seal', opened++)
    })
    const record = quest.record('seal')!
    const goal = 2 + Math.round(values[10] * 6)
    if (record.marks.length >= goal) quest.complete('seal')
    data.set([hold.progress, boost ? 1 : 0, record.marks.length, goal])
    data.set([quest.record('seal')?.status === 'done' ? 1 : 0, ticks.blend, ticks.interval, values[9]], 4)
  }
}
