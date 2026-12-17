import { expect, test } from 'vitest'
import { torchFlame } from '../src/three/torch.js'

import { Mesh } from 'three'

test('share a caller clock and seed across both billboard layers with distinct draw order', () => {
  const clock = { value: 1 }
  const fire = torchFlame(.3, clock)
  expect(fire.children.map(mesh => mesh.renderOrder)).toEqual([1, 2])
  for (const mesh of fire.children) {
    if (!(mesh instanceof Mesh)) throw new Error('Expected billboard')
    expect(mesh.material.uniforms.time).toBe(clock)
    expect(mesh.material.uniforms.seed.value).toBe(.3)
    mesh.geometry.dispose()
    mesh.material.dispose()
  }
})
