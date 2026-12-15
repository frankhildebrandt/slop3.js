import { expect, test } from 'vitest'
import { Group, Mesh } from 'three'
import { vi } from 'vitest'
import { SectionView } from '../src/three/section-view.js'

test('gathers registered sections in scene order into one stable visible list', () => {
  const root = new Group(), a = new Group(), b = new Group(), low = new Group(), high = new Group()
  root.add(a,b)
  a.add(low)
  b.add(high)
  const view = new SectionView<number>({ create: () => new Mesh() })
  const remove = vi.fn()
  view.setNative({ remove })
  view.register(high, 2)
  view.register(low, 1)
  expect(low.children).toHaveLength(0)
  view.refresh(root)
  const { visible } = view
  expect(visible).toEqual([1,2])
  a.visible = false
  view.refresh(root)
  expect(view.visible).toBe(visible)
  expect(visible).toEqual([2])
  view.remove(high)
  view.remove(high)
  expect(remove).toHaveBeenCalledExactlyOnceWith(2)
  expect(visible).toEqual([])
})

test('replaces a layer without leaks and restores styled meshes on fallback', () => {
  const root = new Group(), layer = new Group(), style = vi.fn(), restored = vi.fn()
  const view = new SectionView<number>({ create: () => new Mesh(), style, restored })
  root.position.x = 12
  root.add(layer)
  root.updateMatrixWorld(true)
  view.register(layer, 1)
  const dispose = vi.spyOn((layer.children[0] as Mesh).geometry, 'dispose')
  view.register(layer, 2)
  expect(dispose).toHaveBeenCalledOnce()
  const remove = vi.fn()
  view.setNative({ remove })
  expect(layer.children).toHaveLength(0)
  view.restyle()
  view.setNative()
  expect(remove).toHaveBeenCalledExactlyOnceWith(2)
  expect(restored).toHaveBeenCalledExactlyOnceWith(layer)
  expect(layer.children[0].matrixWorld.elements[12]).toBe(12)
  view.restyle()
  expect(style).toHaveBeenCalledTimes(4)
  view.dispose()
  expect(layer.children).toHaveLength(0)
})
