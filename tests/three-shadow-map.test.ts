import { expect, test } from 'vitest'
import { ShadowMap } from '../src/three/shadow-map.js'

import { Box3, Vector3 } from 'three'

test('ignore changes outside the captured frustum and refresh changes near the focus', () => {
  const map = new ShadowMap(.1, 100)
  const focus = new Vector3()
  const direction = new Vector3(1, 2, 1).normalize()
  map.configure(true, 20, 512, 2)
  const aim = (time: number) => map.aim(focus, direction, time, 1, .01)
  expect(aim(0)).toBe(true)
  map.invalidateWithin(new Box3(new Vector3(500, 500, 500), new Vector3(600, 600, 600)))
  expect(aim(1)).toBe(false)
  map.invalidateWithin(new Box3(new Vector3(-1, -1, -1), new Vector3(1, 1, 1)))
  expect(aim(2)).toBe(true)
  map.configure(false, 20, 512, 2)
  expect(aim(3)).toBe(false)
})
