import { CellLattice } from 'slop3.js/voxel/lattice'
import { LiquidFlow } from 'slop3.js/voxel/liquid'
import { LiquidPressure } from 'slop3.js/voxel/pressure'
import { DisplacementSearch } from 'slop3.js/voxel/displacement'

const grid = new CellLattice(13, 1)
const capacity = 64

/** Fill one chamber, equalize the top layer and insert the piston before opening the gate. */
export function tank(valve: number, head: number, depth: number, steps: number) {
  const water = new Int16Array(13 * 9)
  const piston = new Set<number>()
  const read = (x: number, y: number, z: number) => water[grid.index(x, y, z)]
  const passable = (x: number, y: number, z: number) => z === 0 && y >= 0 && y < 9 && x >= 0 && x < 13 &&
    (x !== 6 || y < valve) && !piston.has(grid.index(x, y, z))
  const index = (x: number, y: number, z: number) => grid.index(x, y, z)
  const layer = Math.floor(head)
  const surface = new Map<number, number>()
  for (let x = 0; x < 13; x++) {
    if (x === 6) continue
    for (let y = 0; y < (x < 6 ? layer : 2); y++) water[index(x, y, 0)] = capacity
    if (x < 6) surface.set(index(x, layer, 0), x % 2 ? Math.round((head - layer) * capacity) : 14)
  }
  const pressure = new LiquidPressure(grid, capacity, (x, y, z) => surface.get(index(x, y, z)) ?? -1)
  pressure.equalize([...surface.keys()], surface)
  for (const [id, value] of surface) water[id] = value
  const body = new DisplacementSearch({ index, passable, volume: read }, capacity, 9)
  for (let i = 0; i < depth; i++) {
    const id = index(1, i, 0)
    const changes = body.makeRoom([1, i, 0], water[id])
    if (!changes) break
    piston.add(id)
    water[id] = 0
    for (const { cell, level } of changes) water[index(...cell)] = level
  }
  const flow = new LiquidFlow({
    read, index, passable, coordinates: id => grid.coordinates(id), compare: (a, b) => a - b,
    write(x, y, z, amount, falling) {
      const id = index(x, y, z)
      const next = falling ? -1 : amount
      if (water[id] === next) return false
      water[id] = next
      flow.wake(x, y, z)
      return true
    },
  }, capacity, .1)
  for (let i = 0; i < water.length; i++) if (water[i]) flow.wake(...grid.coordinates(i))
  for (let i = 0; i < steps; i++) flow.advance(.1)
  return Float32Array.from(water, n => n < 0 ? 1 : n / capacity)
}
