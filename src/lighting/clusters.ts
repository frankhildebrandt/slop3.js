import type { Point3 } from '../frustum.js'
import { regionKey } from './region.js'

export interface LightCluster<T> { source: T, count: number }

/** Merge far lights into successively larger cubes. Keep the highest source and break ties by input order.
 * Once only octants remain, a smaller budget collapses them into one group. */
export function clusterLights<T extends { cell: Point3 }>(sources: readonly T[], limit: number): LightCluster<T>[] {
  if (!Number.isSafeInteger(limit) || limit < 0) throw new RangeError('Expected a nonnegative integer limit.')
  if (!limit) return []
  let extent = 0
  for (const { cell: [x, y, z] } of sources) extent = Math.max(extent, Math.abs(x), Math.abs(y), Math.abs(z))
  if (!Number.isFinite(extent)) throw new RangeError('Expected finite source positions.')
  if (sources.length <= limit) return sources.map(source => ({ source, count: 1 }))
  for (let size = 2; ; size *= 2) {
    const groups = new Map<string, LightCluster<T>>()
    for (const source of sources) {
      const key = regionKey(source.cell, size)
      const entry = groups.get(key)
      if (entry) {
        entry.count++
        if (source.cell[1] > entry.source.cell[1]) entry.source = source
      } else groups.set(key, { source, count: 1 })
    }
    if (groups.size <= limit) return [...groups.values()]
    if (size > extent) {
      const source = sources.reduce((top, item) => item.cell[1] > top.cell[1] ? item : top)
      return [{ source, count: sources.length }]
    }
  }
}
