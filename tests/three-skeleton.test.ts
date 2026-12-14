import { expect, test, vi } from 'vitest'
import { SkinnedMesh, Vector3 } from 'three'
import { bindSkeleton, refreshSkeleton } from '../src/three/skeleton.js'

const joints = [
  { name: 'base', center: [2, 0, 1] },
  { name: 'arm', center: [3, 0, 1], parent: 0 },
  { name: 'hand', center: [3, 2, 1], parent: 1 },
] as const

test('absolute bind centers become local offsets and follow the posed parent', () => {
  const mesh = new SkinnedMesh()
  const [base, arm, hand] = bindSkeleton(mesh, joints)
  expect(base.parent).toBe(mesh)
  expect(hand.parent).toBe(arm)
  expect(hand.position.toArray()).toEqual([0, 2, 0])
  expect(hand.getWorldPosition(new Vector3()).toArray()).toEqual([3, 2, 1])
  arm.rotation.z = Math.PI / 2
  const end = hand.getWorldPosition(new Vector3())
  expect(end.x).toBeCloseTo(1)
  expect(end.y).toBeCloseTo(0)
  mesh.skeleton.dispose()
})

test('a pooled mesh gets a fresh palette with the same bones and bind pose', () => {
  const mesh = new SkinnedMesh()
  const bones = bindSkeleton(mesh, joints)
  const palette = mesh.skeleton
  const dispose = vi.spyOn(palette, 'dispose')
  bones[1].rotation.x = .4
  refreshSkeleton(mesh)
  expect(dispose).toHaveBeenCalledOnce()
  expect(mesh.skeleton).not.toBe(palette)
  expect(mesh.skeleton.boneMatrices).not.toBe(palette.boneMatrices)
  expect(mesh.skeleton.bones[1]).toBe(bones[1])
  expect(mesh.skeleton.boneInverses[1].equals(palette.boneInverses[1])).toBe(true)
  mesh.skeleton.dispose()
})

test('invalid parent graphs and accidental rebinding leave the mesh untouched', () => {
  const mesh = new SkinnedMesh()
  expect(() => bindSkeleton(mesh, [])).toThrow(RangeError)
  for (const parent of [1, -1, .5, 2]) {
    expect(() => bindSkeleton(mesh, [joints[0], { ...joints[1], parent }])).toThrow(RangeError)
    expect(mesh.children).toHaveLength(0)
  }
  bindSkeleton(mesh, joints)
  expect(() => bindSkeleton(mesh, joints)).toThrow()
  expect(mesh.children).toHaveLength(1)
  mesh.skeleton.dispose()
})
