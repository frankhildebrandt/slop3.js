import { firstVoxel } from 'slop3.js/voxel/ray'
import { CellReach } from 'slop3.js/voxel/reach'
import { LightProbes } from 'slop3.js/lighting/visibility'

export const side = 19
const edge = (side - 1) / 2
const index = (x: number, z: number) => x + edge + side * (z + edge)

function height(x: number, z: number) {
  const a = Math.abs(x), b = Math.abs(z), r = Math.max(a, b), d = Math.min(a, b)
  if (r > edge || a + b > 15) return -1
  if (r === 9 && d === 5) return 4.2
  if (r === 8 && d === 0 || r === 4 && d === 4) return 2.8
  if (r === 9) return d < 2 ? .25 : 1.24
  if (r === 6 && d !== (a === 6 ? 2 : 4) && d > 0) return 1.38
  if (r === 3 && d > 1 || r === 4 && d === 2 || r === 7 && d === 6) return 1.18
  return 0
}

/** R holds the masonry, G the flood, B the unobstructed beam and A the lamps lighting visible passages. */
export function vault() {
  const field = new Float32Array(side * side * 4)
  const open = (x: number, y: number, z: number) => y === 0 && height(x, z) === 0
  const flood = new CellReach([0, 0, 0], side, open)
  const lamps: [number, number, number][] = []
  for (let z = -edge; z <= edge; z++) for (let x = -edge; x <= edge; x++) {
    const i = index(x, z) * 4
    const h = height(x, z)
    field[i] = h
    if (h > 2) lamps.push([x, 0, z])
    if (h < 0) continue
    const ray = firstVoxel([.5, .5, .5], [x, 0, z], Math.hypot(x, z), (a, b, c) => !open(a, b, c))
    if (!ray || ray.cell[0] === x && ray.cell[2] === z) field[i + 2] = 1
  }

  return (reach: number, spill: number) => {
    const probes = new LightProbes(open, ([x, , z]) => field[4 * index(Math.floor(x), Math.floor(z)) + 1] > 0,
      { probes: side * side, cellsPerLight: 96 })
    for (let z = -edge; z <= edge; z++) for (let x = -edge; x <= edge; x++) {
      field[4 * index(x, z) + 1] = Number(flood.reaches([x, 0, z], reach))
    }
    for (const lamp of lamps) field[4 * index(lamp[0], lamp[2]) + 3] = Number(probes.near(lamp, spill))
    return field
  }
}
