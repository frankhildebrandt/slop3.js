import { Bone, BufferGeometry, Float32BufferAttribute, Skeleton, SkinnedMesh, Uint16BufferAttribute } from 'three'
import { expect, test } from 'vitest'
import { BindBounds } from '../src/three/bind-bounds.js'

function model() {
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute([0, 1, 0, 2, 2, 3, 7, 1, 0], 3))
  geometry.setAttribute('skinIndex', new Uint16BufferAttribute([0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0], 4))
  geometry.setAttribute('skinWeight', new Float32BufferAttribute([.5, .5, 0, 0, .1, .9, 0, 0, 1, 0, 0, 0], 4))
  geometry.morphTargetsRelative = true
  geometry.morphAttributes.position = [new Float32BufferAttribute([0, 0, 0, 2, 0, 0, 0, 0, 0], 3)]
  const mesh = new SkinnedMesh(geometry)
  const bones = ['body', 'arm'].map(name => Object.assign(new Bone(), { name }))
  mesh.add(...bones)
  mesh.bind(new Skeleton(bones))
  return mesh
}

test('bounds follow morphs in the bind pose, independently of a moving skeleton', () => {
  const mesh = model()
  mesh.morphTargetInfluences![0] = .5
  mesh.skeleton.bones[0].position.set(8, 0, 0)
  mesh.updateMatrixWorld()
  const sample = new BindBounds(mesh)
  mesh.morphTargetInfluences![0] = 0
  const box = sample.bounds(['body'], 1, 2)!
  expect(box.min.toArray()).toEqual([0, 1, 0])
  expect(box.max.toArray()).toEqual([3, 2, 3])
  expect(sample.bounds(['body', 'arm'], 1, 1, x => x > 1)?.min.x).toBe(7)
  expect(sample.bounds(['unknown'], 0, 4)).toBeUndefined()
})

test('new samplers reuse only current joint assignments, including after a buffer upload', () => {
  const mesh = model()
  const first = new BindBounds(mesh)
  const weights = mesh.geometry.getAttribute('skinWeight')
  weights.setXYZW(2, 0, 1, 0, 0)
  weights.needsUpdate = true
  const next = new BindBounds(mesh)
  expect(first.bounds(['arm'], 0, 2)?.max.x).toBe(7)
  expect(next.bounds(['arm'], 0, 2)).toBeUndefined()
  expect(next.bounds(['body'], 0, 2)?.max.x).toBe(7)
  mesh.geometry.deleteAttribute('skinIndex')
  expect(() => new BindBounds(mesh)).toThrow(RangeError)
})

test('mirrored limbs with the same name contribute to one slice', () => {
  const mesh = model()
  mesh.skeleton.bones[0].name = 'arm'
  const box = new BindBounds(mesh).bounds(['arm'], 0, 1)
  expect(box?.min.x).toBe(0)
  expect(box?.max.x).toBe(7)
  mesh.skeleton.dispose()
  mesh.geometry.dispose()
})
