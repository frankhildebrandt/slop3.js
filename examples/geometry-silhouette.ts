import { silhouetteSections } from 'slop3.js/geometry/silhouette'

export function wrap(points: number[][], heights: number[], clearance = .1) {
  return silhouetteSections(heights, (bottom, top) => {
    const row = points.filter(([, y]) => y >= bottom && y <= top)
    if (!row.length) return
    const xs = row.map(([x]) => x), zs = row.map(p => p[2])
    return {
      min: { x: Math.min(...xs), z: Math.min(...zs) },
      max: { x: Math.max(...xs), z: Math.max(...zs) },
    }
  }, { narrow: .05, broad: .18, clearance })
}
