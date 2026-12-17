import { workBatch, DeferredWork } from 'slop3.js/simulation/work'

export function queue(budget: number, loaded: boolean) {
  const waiting = new DeferredWork<string, number>()
  for (const id of [4, 3, 2, 4]) waiting.add('north', id)
  const urgent = loaded ? waiting.take('north') : []
  return workBatch(budget, (a, b) => a - b, urgent, [9, 8, 7, 6, 5])
}
