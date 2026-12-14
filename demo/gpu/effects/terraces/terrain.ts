import { strata, ripple } from '../../../../examples/materials-tile-noise.js'
import { survey } from '../../../../examples/voxel-coverage.js'
import { field } from '../field-texture.js'
import type { Inputs } from '../stage.js'

const side = 64
const peak = (x: number, z: number, w: number, h: number) => Math.exp(-((x / w) ** 2 + (z / h) ** 2))

/** R and G carry integer height, B the noise field and A the river mask. */
function terrain() {
  const height = new Uint8Array(side ** 2 * 4)
  const overview = new Uint8Array(height.length)
  const noise = strata(side)
  for (let i = 0; i < noise.length; i++) {
    const x = i % side - 32, z = Math.floor(i / side) - 32
    const river = Math.abs(x - 6 * Math.sin(z * .15) + 2 * Math.cos(z * .24))
    const west = 22 * peak(x + 16, z + 13, 13, 14) + 8 * peak(x + 22, z - 6, 9, 13)
    const east = 16 * peak(x - 15, z + 19, 18, 12) + 5 * peak(x - 22, z - 6, 11, 17)
    const grain = noise[i] / 255 - .5
    const ridge = Math.sin(x * .46 + z * .18) + .6 * Math.sin(x * .18 - z * .56)
    const h = 3 + (west + east) * (.91 + grain * .51 + ridge * .091) + 2 * grain + 2 * ripple(x / side, z / side)
    const shore = Math.min(1, Math.max(0, (river - 1.86) / 6))
    const y = Math.max(2, Math.round(h * shore))
    const water = y === 2
    height.set([y, 0, noise[i], water ? 255 : 0], i * 4)
    const color = water ? [13, 126, 172] : y > 16 ? [163, 204, 184] : y > 10 ? [76, 146, 107] : [49, 97, 78]
    overview.set([...color, 255], i * 4)
  }
  return { height, overview }
}

export function maps<R>(stage: Inputs<R>) {
  const { height, overview } = terrain()
  const blocks = field(stage, 1, 'rgba8unorm').update(new Uint8Array([0, 0, 0, 255]))
  const heights = field(stage, side, 'rgba8unorm').update(height)
  const colors = field(stage, side, 'rgba8unorm').update(overview)
  const coverage = field(stage, side, 'r8unorm')
  const update = survey(side)
  let radius = -1
  stage.prepare = values => {
    const next = Math.round(6 + values[8] * 39)
    if (next === radius) return
    radius = next
    coverage.update(update(32, 32, radius).edge)
  }
  return { blocks, heights, colors, edge: coverage.view }
}
