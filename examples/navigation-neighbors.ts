import { Neighborhood } from 'slop3.js/navigation/neighbors'

export function nearby(x: number, radius: number) {
  const grid = new Neighborhood<number>(40)
  const points: [number, number][] = Array.from({ length: 42 }, (_, i) =>
    [(i * 43 % 193) - 96, (i * 83 % 101) - 50])
  points.forEach((point, index) => grid.add(point, index))
  return { points, hits: grid.nearby([x, 0], radius) }
}
