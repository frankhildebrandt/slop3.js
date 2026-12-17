import { expect, test } from 'vitest'
import { traceLines } from '../src/navigation/lines.js'

test('trace each undirected edge once, stopping at forks and closing isolated loops', () => {
  const lines = traceLines([[1, 2, 3], [4, 2, 1], [5, 6, 7, 5], [2, 2]], n => n)
  expect(lines).toEqual([[1, 2], [2, 3], [2, 4], [5, 6, 7, 5]])
})
