import { cablePoint } from 'slop3.js/geometry/cable'

export function cable(progress: number, ratio: number) {
  const nodes: [number, number, number][] = [[0, 10, 0], [32, 24, 0], [100, 40, 0]]
  const sample = (t: number) => cablePoint(nodes, t, { ratio, maximum: 18 })
  return { car: sample(progress), rope: Array.from({ length: 101 }, (_, i) => sample(i / 100)) }
}
