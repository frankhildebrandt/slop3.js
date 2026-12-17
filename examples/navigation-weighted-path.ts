import { weightedPath } from 'slop3.js/navigation/weighted-path'

export function crossings(toll: number, attempts: number) {
  return weightedPath<number>(0, {
    key: n => n, goal: n => n === 8, estimate: () => 0, attempts,
    expand({ at, cost }, offer) {
      if (at === 2) offer(6, cost + toll)
      offer(at + 1, cost + 1)
    },
  })?.map(node => node.at)
}
