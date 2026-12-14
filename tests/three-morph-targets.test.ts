import { BufferGeometry, Float32BufferAttribute, Mesh } from 'three'
import { expect, test } from 'vitest'
import { setMorphWeights, setRelativeMorphs } from '../src/three/morph-targets.js'

test('allocate sparse named channels in first-use order, with independent mesh weights', () => {
  const g = new BufferGeometry().setAttribute('position', new Float32BufferAttribute([1, 2, 3, 4, 5, 6, 7, 8, 9], 3))
  setRelativeMorphs(g, (x, y, z, i) => i ? {
    flex: [x, -y, z], lift: [0, i === 2 ? 2 : 0, 0], tiny: [.000001, 0, 0],
  } : undefined)
  expect(g.morphTargetsRelative).toBe(true)
  const attrs = g.morphAttributes.position!
  expect(attrs.map(a => a.name)).toEqual(['flex', 'lift'])
  expect(Array.from(attrs[0].array)).toEqual([0, 0, 0, 4, -5, 6, 7, -8, 9])
  expect(Array.from(attrs[1].array)).toEqual([0, 0, 0, 0, 0, 0, 0, 2, 0])
  const a = new Mesh(g), b = new Mesh(g)
  setMorphWeights(a, { lift: 1, absent: 12, flex: -.3 })
  setMorphWeights(a, { lift: .5 })
  expect(a.morphTargetInfluences).toEqual([-.3, .5])
  expect(b.morphTargetInfluences).toEqual([0, 0])
  setRelativeMorphs(g, () => undefined)
  expect(g.morphAttributes.position).toEqual([])
})

test('zero tolerance keeps named zero channels in fixed order for animation tracks', () => {
  const g = new BufferGeometry().setAttribute('position', new Float32BufferAttribute([0, 0, 0], 3))
  setRelativeMorphs(g, () => ({ a: [0, 0, 0], b: [0, 0, 1] }), 0)
  expect(g.morphAttributes.position!.map(a => a.name)).toEqual(['a', 'b'])
  expect(() => setRelativeMorphs(g, () => undefined, -1)).toThrow(RangeError)
})
