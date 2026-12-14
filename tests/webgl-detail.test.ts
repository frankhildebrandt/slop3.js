import { expect, test } from 'vitest'
import { surfaceDetailGlsl } from '../src/webgl/surface-detail.js'
import { surfaceGrainWgsl } from '../src/webgpu/surface-detail.js'

const atlas = { columns: 3, tile: 64, gutter: 4 }

test.each([surfaceDetailGlsl, surfaceGrainWgsl])('%s accepts padded tiles and rejects ambiguous detail maps', compose => {
  expect(compose({ ...atlas, slots: 16, padding: .5 })).toBeTruthy()
  for (const invalid of [{ slots: 1 }, { slots: 17 }, { slots: 2.5 }, { padding: 0 }, { padding: 1e-50 },
    { padding: .51 }, { columns: 0 }, { gutter: -1 }, { tile: .25 }, { tile: 65536 }]) {
    expect(() => compose({ ...atlas, ...invalid })).toThrow(RangeError)
  }
})
