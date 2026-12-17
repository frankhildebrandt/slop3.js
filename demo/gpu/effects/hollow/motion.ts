import { VoxelBrush } from 'slop3.js/voxel/brush'
import { CaveVolume } from 'slop3.js/voxel/caves'
import { packRuns, runCells } from 'slop3.js/voxel/runs'
import { RiverChannel, riverbed } from 'slop3.js/terrain/river'
import type { Animation } from '../miniature.js'
import type { XYZ } from '../model.js'

class Vault extends VoxelBrush {
  readonly grid = new Uint8Array(64 * 32)
  protected paint(x: number, y: number, _z: number, value: number) {
    this.grid[y * 64 + x] = value
  }

  *stone(): IterableIterator<[XYZ, number]> {
    for (const [i, id] of this.grid.entries()) if (id) yield [[i % 64, i >> 6, 0], id]
  }
}

export const animate: Animation = () => {
  let key = ''
  return (data, values, time) => {
    data.set([values[8], values[9], values[10], time])
    const next = values.subarray(8, 12).join('/')
    if (key === next) return
    key = next
    const vault = new Vault([0, 0, 0], [63, 31, 0])
    vault.fill([0, 0, 0], [63, 31, 0], 1)
    new CaveVolume([32, 13, 0], [20 + values[8] * 14, 11 + values[8] * 9, 6], 73).stamp(vault, () => 31)
    const size = Math.round(3 + 9 * values[9])
    const count = Math.floor(values[10] * 11)
    for (let i = 0; i <= count; i++) {
      const x = 6 + (i * 13) % 52
      vault.fill([x, 30, 0], [x + 1, 32 - size - i % 5, 0], 2)
    }
    const river = new RiverChannel([[0, 5, 6], [36, 3, 5], [63, 0, 4]], 2.3 + values[11] * 6, 0)
    data.fill(0, 4)
    for (const chunk of packRuns(vault.stone())) {
      for (const [index, id] of runCells((x, y) => y * 64 + x, chunk)) data[4 + index] = id
    }
    for (let i = 0; i < 64; i++) for (let y = 0; y < 16; y++) {
      const sample = river.sample(i, y)
      if (sample && riverbed(14, sample, 0) < sample.level) data[4 + y * 64 + i] = 3
    }
  }
}
