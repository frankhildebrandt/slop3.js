import { expect, test, vi } from 'vitest'
import { Group } from 'three'
import { StreamColumn } from '../src/three/column.js'

test('attaches and prunes fixed layers as a column enters the horizontal camera range', () => {
  const terrain = new Group(), column = new StreamColumn(-16, 32)
  const peak = column.createLayer(64)
  const range = { intersectsColumn: () => true, intersects: (_: number, y: number) => y === 0 }
  column.updateVisibility(range, terrain)
  const plain = column.createLayer(0)
  expect([peak.visible, plain.visible, column.visible]).toEqual([false,false,false])
  column.updateVisibility(range, terrain)
  expect([peak.visible, plain.visible, column.parent]).toEqual([false,true,terrain])
  column.updateVisibility({ ...range, intersects: () => false }, terrain)
  expect(column.parent).toBeNull()
  column.updateVisibility({ intersectsColumn: () => false, intersects: () => { throw new Error('Too far') } }, terrain)
})

test('revisits static layers only after a change and keeps animated layers live', () => {
  const column = new StreamColumn(-4, 7)
  const fixed = column.createLayer(5)
  const tick = vi.spyOn(fixed, 'updateMatrixWorld')
  column.updateMatrixWorld(true)
  column.updateMatrixWorld(true)
  expect(tick).toHaveBeenCalledOnce()
  expect(fixed.matrixWorld.elements.slice(12, 15)).toEqual([-4,5,7])
  const animated = column.createLayer(-3, true)
  column.updateMatrixWorld()
  animated.position.x = 2
  column.updateMatrixWorld()
  expect(animated.matrixWorld.elements.slice(12, 15)).toEqual([-2,-3,7])
  column.remove(animated)
  column.updateMatrixWorld()
  expect(tick).toHaveBeenCalledTimes(3)
})

test('reparenting one layer does not suspend its animated sibling', () => {
  const column = new StreamColumn(0, 0)
  const first = column.createLayer(0, true)
  const second = column.createLayer(1, true)
  column.updateMatrixWorld()
  new Group().add(first).remove(first)
  second.position.x = 3
  column.updateMatrixWorld()
  expect(second.matrixWorld.elements[12]).toBe(3)
})
