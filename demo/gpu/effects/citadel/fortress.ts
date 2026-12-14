import { TileJobs } from 'slop3.js/render/jobs'
import { AtlasMeshBuilder } from 'slop3.js/voxel/atlas-mesh'
import { VoxelEdits } from 'slop3.js/voxel/edits'
import { GreedyFaces } from 'slop3.js/voxel/greedy'
import { keep } from './keep.js'

type Cell = [number, number, number]
const side = 8
const palette = new Uint8Array([
  0, 0, 0, 89, 79, 145, 60, 49, 107, 255, 212, 163,
  250, 161, 105, 46, 36, 92, 54, 75, 183, 218, 43, 81,
  252, 159, 39, 255, 214, 107, 66, 148, 124, 36, 104, 112,
  92, 230, 255, 136, 192, 93, 255, 40, 65, 0, 0, 0,
])

function decode(id: number): Cell {
  return [(id & 127) - 64, (id >> 7 & 127) - 64, (id >> 14) - 64]
}

/** Use the one-cell halo for occlusion and emit geometry only for cells in the current tile. */
function surface(at: Cell, pairs: Float64Array) {
  const cells = new Map<number, number>()
  for (let i = 0; i < pairs.length; i += 2) cells.set(pairs[i], pairs[i + 1])
  const greedy = new GreedyFaces(side)
  let faces = 0
  for (const [address, tile] of cells) {
    const local = decode(address).map((x, i) => x - at[i]) as Cell
    if (local.some(x => x < 0 || x >= side)) continue
    for (const axis of [0, 1, 2] as const) for (const sign of [-1, 1] as const) {
      if (cells.has(address + sign * (1 << (axis * 7)))) continue
      greedy.add(local, axis, sign, tile)
      faces++
    }
  }
  const atlas = new AtlasMeshBuilder(palette, 4)
  greedy.flush(quad => atlas.quad(quad, [.61, .94, .45, 1, .83, .76][quad.face]))
  return { mesh: atlas.pack(), faces }
}

/** Order the reveal by proximity to a point below the keep, preserving worker-sized boundaries. */
export function fortress() {
  const edits = new VoxelEdits(side, decode)
  keep((x, y, z, tile) => edits.set(x + 64 + ((y + 64) << 7) + ((z + 64) << 14), tile))
  const jobs = new TileJobs(side, 0)
  for (const key of edits.keys()) jobs.mark(key, edits.get(key)!.coord)
  const corners: number[] = []
  const count = Array.from(jobs.keys()).length
  let faces = 0
  for (let i = 0; i < count; i++) {
    const job = jobs.next(0, [0, -5, 0])!
    const tile = edits.get(job.key)!
    const at = tile.coord.map(x => x * side) as Cell
    const batch = surface(at, edits.payload(tile))
    jobs.finish(job.revision)
    const { indices, positions, colors, tiles } = batch.mesh
    faces += batch.faces
    for (const id of indices) {
      const j = id * 3
      corners.push(positions[j] + at[0], positions[j + 1] + at[1], positions[j + 2] + at[2], tiles[id],
        colors[j] / 255, colors[j + 1] / 255, colors[j + 2] / 255, i / count)
    }
  }
  return { corners, faces }
}
