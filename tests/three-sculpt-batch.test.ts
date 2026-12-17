import { expect, test } from 'vitest'
import { SculptBatch } from '../src/three/sculpt-batch.js'

import { MeshStandardMaterial } from 'three'

test('collect mixed shapes in palette order and keep all attributes aligned', () => {
  const finishes = { clay: new MeshStandardMaterial(), brass: new MeshStandardMaterial(), silk: new MeshStandardMaterial() }
  const batch = new SculptBatch(['clay', 'brass', 'silk'], key => finishes[key], 'clay', 'brass')
  batch.plate([[[0,0,0],[1,0,0],[0,1,0]], [[0,0,1],[1,0,1],[0,1,1]]], 0xffffaa)
  batch.box(0,0,0, 1,1,1, 0x888888)
  batch.sculpt({ points: [0,0,0, 1,0,0, 0,1,0], triangles: [0,1,2,0] }, [0,1,0], [1,1,1], [0xbbcca1])
  batch.pixel(0,0,0, .8,.8, 0x000000, -1)
  const { material, geometry } = batch.mesh()
  expect(material).toEqual([finishes.clay, finishes.brass])
  expect(geometry.groups.map(({ start, count }) => [start, count])).toEqual([[0,45],[45,24]])
  for (const name of ['position','normal','color','paintCavity','uv']) expect(geometry.getAttribute(name).count).toBe(69)
  expect(() => new SculptBatch(['clay', 'clay'], () => finishes.clay, 'clay')).toThrow()
})
