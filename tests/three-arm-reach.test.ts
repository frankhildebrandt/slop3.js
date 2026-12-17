import { expect, test } from 'vitest'
import { armReach } from '../src/three/arm-reach.js'

import { Group, Vector3 } from 'three'

test('reach a point in world space under a rotated and scaled parent', () => {
  const parent = new Group(), arm = new Group(), forearm = new Group(), hand = new Group()
  parent.add(arm)
  arm.add(forearm)
  forearm.add(hand)
  forearm.position.y = hand.position.y = -.5
  parent.scale.setScalar(2)
  parent.rotation.y = .3
  const reach = armReach(arm, forearm, .5, new Vector3(0, 0, 1))
  const target = new Vector3(.3, -.9, 1)
  reach(target)
  expect(hand.getWorldPosition(new Vector3()).distanceTo(target)).toBeLessThan(1e-6)
  reach(new Vector3())
  expect(hand.getWorldPosition(new Vector3()).distanceTo(target)).toBeLessThan(1e-6)
})
