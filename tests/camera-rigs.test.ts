import { expect, test } from 'vitest'
import { gazeAt, mixAngle, FocusTrack } from '../src/camera/tracking.js'
import { CameraBoom } from '../src/camera/boom.js'
import { CameraShake, shakeAt } from '../src/camera/shake.js'
import { pickLandmark } from '../src/camera/landmark.js'

test('tracks the shorter arc across yaw wrap and eases only the zoom on release', () => {
  const track = new FocusTrack(1.5, Math.log(2))
  const pose = { yaw: Math.PI - .1, pitch: .3 }
  expect(gazeAt([0, 1, 0], [1, 1, 0]).yaw).toBe(-Math.PI / 2)
  expect(mixAngle(pose.yaw, -Math.PI + .1, .5)).toBeCloseTo(Math.PI, 12)
  track.step(1, pose, [0, 0, 0], [Math.sin(.1), 0, Math.cos(.1)])
  expect(pose.yaw).toBeCloseTo(Math.PI, 12)
  expect(pose.pitch).toBeCloseTo(.15)
  expect(track.zoom).toBe(1.25)
  const last = { ...pose }
  track.step(1, pose, [0, 0, 0])
  expect(pose).toEqual(last)
  expect(track.zoom).toBe(1.125)
})

test('shortens a shoulder boom immediately, then extends gradually and respects its minimum', () => {
  const boom = new CameraBoom({ distance: 4, step: .25, minimum: 1, recovery: .5 })
  const eye = [0, 1, 0] as const, forward = [0, 0, -1] as const
  expect(boom.position(eye, forward, 0, .1, p => p[2] < 2)).toEqual([0, 1, 1.75])
  expect(boom.position(eye, forward, 0, .5, () => true)).toEqual([0, 1, 2.75])
  expect(boom.position(eye, forward, 0, .1, () => false)).toBeNull()
  boom.reset()
  expect(boom.position(eye, forward, 0, 0, () => true)).toEqual([0, 1, 4])
  expect(() => new CameraBoom({ distance: 4, step: 0 })).toThrow(RangeError)
})

test('a short camera impulse has quadratic falloff and a weaker kick cannot add to it', () => {
  expect(shakeAt(5, 10, 2)).toBe(.5)
  expect(shakeAt(15, 10, 2)).toBe(0)
  const kick = new CameraShake({ maximum: 2, decay: .25, rates: [Math.PI / 2, 2, 3] })
  kick.kick(8)
  kick.kick(.1)
  expect(kick.offset(1)[0]).toBeCloseTo(.5, 12)
  expect(kick.offset(1)[0]).toBeCloseTo(0, 12)
  kick.offset(10)
  expect(kick.offset(.1)).toEqual([0, 0, 0])
})

test('refines a skyline target inside a rectangular survey without crossing its bounds', () => {
  const map = { minX: -10, maxX: 10, minZ: 20, maxZ: 32, stepX: 5, stepZ: 4 }
  const best = pickLandmark(map, (x, z) => {
    expect(x).toBeGreaterThanOrEqual(-10)
    expect(z).toBeLessThanOrEqual(32)
    return 32 - (x - 4) ** 2 - (z - 31) ** 2
  }, (_, y) => y)
  expect(best).toEqual([4, 32, 31])
  expect(pickLandmark(map, () => 0, () => -Infinity)).toBeUndefined()
  expect(() => pickLandmark({ ...map, stepZ: 0 }, () => 0, () => 1)).toThrow(RangeError)
})

test('smoothing a fixed target gives the same pose at different frame rates', () => {
  function sample(fps: number) {
    const track = new FocusTrack(1.3, 4.5)
    const aim = { yaw: 3, pitch: -.6 }
    for (let i = 0; i < fps; i++) track.step(1 / fps, aim, [1, 4, 2], [1.4, 6, 12])
    return [aim.yaw, aim.pitch, track.zoom]
  }
  const target = sample(1)
  sample(144).forEach((n, i) => expect(n).toBeCloseTo(target[i], 12))
})

test('a shoulder offset follows yaw and invalid pivots never reach the collision callback', () => {
  const arm = new CameraBoom({ distance: 3, shoulder: 1, lift: .5, step: .2 })
  const pose = arm.position([1, 5, 8], [-1, 0, 0], Math.PI / 2, 0, () => true)
  expect(pose).toEqual([4, 5.5, 7])
  let checked = false
  expect(() => arm.position([0, NaN, 0], [0, 0, -1], 0, 0, () => { checked = true; return true })).toThrow(RangeError)
  expect(checked).toBe(false)
})

test('a shake retains its initial rates when the caller reuses a tuple for another camera', () => {
  const rates: [number, number, number] = [Math.PI / 2, 0, 0]
  const shake = new CameraShake({ maximum: 1, decay: .5, rates })
  rates[0] = 0
  shake.kick(1)
  expect(shake.offset(1)[0]).toBeCloseTo(.5)
  expect(() => shake.kick(NaN)).toThrow(RangeError)
  expect(() => shake.offset(-.01)).toThrow(RangeError)
})

test('a hint can recover a narrow peak missed by the coarse survey', () => {
  const patch = { minX: 0, maxX: 10, minZ: -5, maxZ: 5, stepX: 5, stepZ: 5, hint: [3, 2] as const }
  const result = pickLandmark(patch, (x, z) => x === 3 && z === 1 ? 52 : 0, (_, y) => y || -Infinity)
  expect(result).toEqual([3, 52, 1])
})
