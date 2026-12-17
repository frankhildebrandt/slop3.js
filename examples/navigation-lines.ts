import { traceLines } from 'slop3.js/navigation/lines'

export function network(branch: number) {
  return traceLines([[0, 1, 2, 3, 4], [5, branch, 6], [7, 8, 9, 7]], id => id)
}
