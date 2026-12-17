import { packRuns, runCells, RUN_SIDE } from 'slop3.js/voxel/runs'

export function wall(height: number, opening: number) {
  function* cells(): IterableIterator<[[number, number, number], number]> {
    for (let y = 0; y < height; y++) for (let x = 0; x < RUN_SIDE; x++) {
      if (x < 16 - opening || x > 16 + opening || y > 6) yield [[x, y, 0], 1]
    }
  }
  const [tile] = packRuns(cells())
  return { runs: tile.runs.length / 3, cells: [...runCells((x, y) => x + y * RUN_SIDE, tile)] }
}
