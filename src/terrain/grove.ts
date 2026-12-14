export const treeStride = 8
export type TreeInstance = readonly [x: number, y: number, z: number, height: number, width: number,
  brightness: number, leanX: number, leanZ: number]

interface Regions { minX: number, minZ: number, regionSize: number }

/** Cluster trees for independent culling. Each batch owns one transferable Float32 buffer for three/trees. */
export function groveBatches<T>(sites: Iterable<T>, grid: Regions, model: (site: T) => string,
  place: (site: T) => TreeInstance) {
  const { minX, minZ, regionSize } = grid
  if (!(regionSize > 0) || ![regionSize, minX, minZ].every(Number.isFinite)) {
    throw new RangeError('Expected a finite origin and positive region size.')
  }
  const groups = new Map<string, { first: T, rows: number[] }>()
  for (const site of sites) {
    const row = place(site)
    if (row.length !== treeStride || row[3] <= 0 || row[4] <= 0 || !row.every(Number.isFinite)) {
      throw new RangeError('Expected eight finite instance values and positive height and width.')
    }
    const x = Math.floor((row[0] - minX) / regionSize), z = Math.floor((row[2] - minZ) / regionSize)
    const key = `${x},${z}/${model(site)}`
    let group = groups.get(key)
    if (!group) groups.set(key, group = { first: site, rows: [] })
    group.rows.push(...row)
  }
  return Array.from(groups.values(), ({ first, rows }) => ({ first, instances: new Float32Array(rows) }))
}
