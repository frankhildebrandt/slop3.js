import { Drift } from 'slop3.js/animation/drift'
import { SampleWindow } from 'slop3.js/render/sample-window'
import { WeatherGrid } from 'slop3.js/terrain/weather-grid'
import { particleQuads } from 'slop3.js/three/particle-quads'
import { instanceField } from '../vertex-field.js'
import type { Inputs } from '../stage.js'

const side = 32
const roof = (x: number, z: number) => .45 + .3*Math.sin(.36*x + .64*z) + .24*Math.cos(.28*x - .69*z)

/** Feed a moving rain layer from one row-major grid of puddle depths. */
export function street<R>(stage: Inputs<R>) {
  const grid = new WeatherGrid(side)
  const view = new SampleWindow(0, 0)
  const texture = stage.texture({ size: side, format: 'rgba32float' })
  const cells = new Float32Array(side * side * 4)
  const drift = new Drift()
  stage.prepare = (values, time) => {
    const area = view.advance(grid, Math.floor(31*values[10]), 0, time, 0, 1)
    if (area) {
      grid.scan(area, roof)
      for (let i = 0; i < grid.ceiling.length; i++) cells[4*i] = grid.ceiling[i]
      texture.update(cells)
    }
    drift.update(time, values[8] - .5, 0)
    values[12] = drift.east
  }
  return texture.view
}

export function drops<R>(stage: Inputs<R>) {
  let state = 312
  const n = 1600
  const quad = particleQuads(n, () => {
    state = (Math.imul(1664525,state)+1013904223) >>> 0
    return state / 2**32
  })
  const p = quad.attributes.position, seed = quad.attributes.offset
  const model: number[] = [], instances: number[] = []
  for (const i of quad.index!.array) model.push(p.getX(i),p.getY(i),0,0)
  for (let i = 0; i < n; i++) instances.push(seed.getX(i),seed.getY(i),seed.getZ(i),i/n,0,0,0,0)
  quad.dispose()
  return instanceField(stage, model, instances)
}
