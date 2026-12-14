import { BoxGeometry, Mesh, MeshBasicMaterial } from 'three'
import { expect, test, vi } from 'vitest'
import { Assembly, joinParts } from '../src/three/assembly.js'

test('combine only identical material references and consume each batch once', () => {
  const blue = new MeshBasicMaterial({ color: 'blue' }), second = blue.clone()
  const a = new BoxGeometry(), b = new BoxGeometry(), c = new BoxGeometry()
  const release = vi.fn()
  for (const part of [a, b, c]) part.addEventListener('dispose', release)
  const assembly = new Assembly()
  assembly.add(blue, a)
  assembly.add(second, b)
  assembly.add(blue, c)
  const group = assembly.build()
  const meshes = group.children as Mesh[]
  expect(meshes.map(m => m.material)).toEqual([blue, second])
  expect(meshes[0].geometry.index!.count).toBe(72)
  expect(meshes[0].geometry.getAttribute('uv').count).toBe(48)
  expect(release).toHaveBeenCalledTimes(3)
  expect(assembly.build().children).toHaveLength(0)
  for (const mesh of meshes) mesh.geometry.dispose()
  blue.dispose()
  second.dispose()
})

test('untextured models combine indexed panels with loose triangles without a UV channel', () => {
  const material = new MeshBasicMaterial()
  const walls = new BoxGeometry(), roof = walls.toNonIndexed().deleteAttribute('uv')
  const assembly = new Assembly()
  assembly.add(material, walls)
  assembly.add(material, roof)
  const mesh = assembly.build('untextured').children[0] as Mesh
  expect(mesh.geometry.index).toBeNull()
  expect(mesh.geometry.hasAttribute('uv')).toBe(false)
  expect(mesh.geometry.getAttribute('position').count).toBe(72)
  mesh.geometry.dispose()
  material.dispose()
})

test('joining temporary parts disposes each source just once and preserves the combined buffers', () => {
  const box = new BoxGeometry(), release = vi.fn()
  box.addEventListener('dispose', release)
  const combined = joinParts([box, box])
  expect(release).toHaveBeenCalledOnce()
  expect(combined.index!.count).toBe(72)
  combined.dispose()
  expect(() => joinParts([])).toThrow(RangeError)
})

test('an incompatible batch releases its parts, preserves materials and can be used again', () => {
  const material = new MeshBasicMaterial(), other = material.clone()
  const parts = [new BoxGeometry(), new BoxGeometry(), new BoxGeometry().deleteAttribute('uv')]
  const disposed = vi.fn(), release = vi.fn()
  for (const part of parts) part.addEventListener('dispose', disposed)
  for (const paint of [material, other]) paint.addEventListener('dispose', release)
  const batch = new Assembly()
  batch.add(material, parts[0])
  batch.add(other, parts[1])
  batch.add(other, parts[2])
  const warn = vi.spyOn(console, 'error').mockImplementation(() => {})
  try {
    expect(() => batch.build()).toThrow(/incompatible/)
  } finally {
    warn.mockRestore()
  }
  expect(disposed).toHaveBeenCalledTimes(3)
  expect(batch.build().children).toHaveLength(0)
  const discarded = new BoxGeometry()
  discarded.addEventListener('dispose', disposed)
  batch.add(material, discarded)
  batch.add(other, discarded)
  batch.clear()
  expect(disposed).toHaveBeenCalledTimes(4)
  expect(release).not.toHaveBeenCalled()
  material.dispose()
  other.dispose()
})
