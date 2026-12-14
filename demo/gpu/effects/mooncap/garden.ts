import { nearest } from '../../../../examples/lighting-budget.js'
import { meadow } from '../../../../examples/voxel-scatter.js'

export const grid = 17
const side = grid * 4

function random(x: number, z: number, lane: number) {
  const wave = Math.sin(x * 17.27 + z * 87.91 + lane * 27.35) * 45971.5
  return wave - Math.floor(wave)
}

/** Sample stable swarm sites once. Allocate the larger pools of ground light separately. */
export function garden() {
  const habitat = new Float32Array(side * side * 4)
  const sites = new Float32Array(grid * grid * 4)
  for (let z = 0; z < side; z++) for (let x = 0; x < side; x++) {
    const k = 4 * (z * side + x)
    const moss = .5 + .5 * Math.cos(x * .28 + Math.sin(z * .5))
    habitat[k] = moss * 2 + .8 * Math.sin(z * .47)
    habitat[k + 1] = .39 + .61 * moss
  }
  meadow(habitat, side, grid, .92, 1, random)
  const patches = Array.from({ length: grid ** 2 }, (_, i) => {
    const k = i * 8
    const cell = [habitat[k + 2], habitat[k + 3], habitat[k + 6]] as const
    sites.set([cell[0] / side, cell[1], cell[2] / side, 0], i * 4)
    return { cell, i, chance: random(i, 17, 4), weight: habitat[k + 7] }
  }).filter(patch => patch.weight > 0)

  return (density: number, budget: number) => {
    const active = patches.filter(patch => patch.chance < density)
    for (const patch of patches) sites[patch.i * 4 + 3] = 0
    for (const { i, weight } of active) sites[i * 4 + 3] = weight
    for (const { i, weight } of nearest(active, 31, 53, budget, 16)) sites[i * 4 + 3] = -weight
    return sites
  }
}
