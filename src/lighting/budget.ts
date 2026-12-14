import type { Point3 } from '../frustum.js'
import { regionKey } from './region.js'

interface Options<T> {
  spacing?: number
  eligible?: (source: T) => boolean
}

/** Take ranked lights, optionally offering one slot per region first. Stop probing once the budget is full. */
export function selectLights<T extends { cell: Point3 }>(ranked: readonly T[], limit: number,
  { spacing = 0, eligible }: Options<T> = {}) {
  if (!Number.isSafeInteger(limit) || limit < 0 || !Number.isFinite(spacing) || spacing < 0) {
    throw new RangeError('Expected a nonnegative integer budget and nonnegative spacing.')
  }
  const selected: T[] = []
  if (!limit) return selected
  let candidates = ranked
  if (spacing > 0) {
    const filled = new Set<string>()
    const deferred: T[] = []
    for (const source of ranked) {
      const key = regionKey(source.cell, spacing)
      if (filled.has(key)) deferred.push(source)
      else if (!eligible || eligible(source)) {
        filled.add(key)
        selected.push(source)
        if (selected.length === limit) return selected
      }
    }
    candidates = deferred
  }
  for (const source of candidates) {
    if (selected.length === limit) break
    if (!eligible || eligible(source)) selected.push(source)
  }
  return selected
}
