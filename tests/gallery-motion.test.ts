import { expect, test } from 'vitest'
import { sparks } from '../demo/gpu/effects/firebird/sparks.js'
import { railway } from '../demo/gpu/effects/viaduct/railway.js'
import type { Inputs } from '../demo/gpu/effects/stage.js'

function capture() {
  let result: Float32Array
  const stage: Inputs<number> = {
    linear: 0,
    buffer: () => { throw new Error('Unexpected buffer') },
    sampler: () => { throw new Error('Unexpected sampler') },
    texture: ({ size }) => ({
      view: size,
      update(data) {
        if (data instanceof Float32Array) result = data
        return size
      },
    }),
  }
  const system = sparks(stage)
  expect(system.mesh.vertices).toBe(256 * 6)
  return (time: number) => {
    stage.prepare!(new Float32Array(), time)
    return result.slice()
  }
}

test('recycled sparks rejoin the same positions on seek and during continuous playback', () => {
  const sample = capture()
  const first = sample(0)
  for (let i = 1; i < 216; i++) sample(i / 24)
  const continuous = sample(9)
  expect(continuous.length).toBe(256 * 4)
  const paused = sample(9)
  expect(paused).toEqual(continuous)
  expect(sample(0)).toEqual(first)
  const seek = sample(9)
  expect(Math.max(...continuous.map((v, i) => Math.abs(v - seek[i])))).toBeLessThan(1e-6)
})

test('the train holds at the platform and all five coaches stay on the grade during reversals', () => {
  const sample = railway()
  const stopped = sample(0, 0, 1, .8).slice(4)
  expect(sample(2, 0, 1, .8).slice(4)).toEqual(stopped)
  expect(sample(5, 0, 1, .8).slice(4)).not.toEqual(stopped)
  for (const grade of [0, .72, 1]) {
    let error = 0, gap = 0
    for (let frame = 0; frame < 160; frame++) {
      const poses = sample(frame * .124, 0, .71, grade)
      for (let i = 4; i < poses.length; i += 4) {
        const x = poses[0] + poses[i], y = poses[1] + poses[i + 1]
        error = Math.max(error, Math.abs(y - (.12 * grade * x - .047 * Math.cos(x * 1.96))))
        if (i > 4) gap = Math.max(gap, Math.abs(.282 - Math.hypot(poses[i] - poses[i-4], poses[i+1] - poses[i-3])))
      }
    }
    expect(error).toBeLessThan(.00001)
    expect(gap).toBeLessThan(.0001)
  }
})
