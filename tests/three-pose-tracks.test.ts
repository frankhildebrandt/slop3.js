import { expect, test } from 'vitest'
import { PoseTracks } from '../src/three/pose-tracks.js'

test('sample a pose once per key and compensate rotation around an offset pivot', () => {
  let sampled = 0
  const frames = new PoseTracks(2, 4, phase => {
    sampled++
    return { roll: phase * Math.PI }
  })
  const rotation = frames.rotation('body', p => [0, 0, p.roll])
  const position = frames.pivot('body', [0, 1, 0], () => [0, 0, 0], p => [0, 0, p.roll])
  expect(sampled).toBe(5)
  expect([...position.times]).toEqual([0, .5, 1, 1.5, 2])
  expect([...position.values.slice(6, 9)]).toEqual([1, 1, 0])
  expect(rotation.name).toBe('body.quaternion')
  expect(rotation.validate()).toBe(true)
  expect(() => new PoseTracks(1, 0, () => 0)).toThrow()
})
