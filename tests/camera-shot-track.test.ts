import { expect, test } from 'vitest'
import { sunset } from '../examples/camera-shot-track.js'
import { ShotTrack } from '../src/camera/shot-track.js'

test('hold the outgoing frame during a dissolve and discard it after the fade', () => {
  const track = sunset(1, 2)
  expect(track.at(-1)).toBeUndefined()
  expect(track.at(6)).toBeUndefined()
  expect(track.at(3)?.mix).toBe(0)
  expect(track.at(3.5)?.mix).toBe(.5)
  expect(track.at(4)?.previous).toBeUndefined()
  expect(track.at(3.5)?.previous).toEqual({ image: 'day', x: .365, y: .18, size: .5 })
  expect(track.at(3.5)?.current.image).toBe('night')
  expect(track.at(3)?.current.size).toBe(.5)
  expect(sunset(0, 2).at(3)?.mix).toBe(1)
})

test('fixed anchors survive reverse seeking and do not read outside the image', () => {
  const track = sunset(.25, 4)
  for (const t of [5.9, 3.2, 0, 1, 3, 5.99, 2.8]) {
    const { x, y, size } = track.at(t)!.current
    const [u, v] = t < 3 ? [.73, .36] : [.29, .3]
    expect(x + u * size).toBeCloseTo(u)
    expect(y + v * size).toBeCloseTo(v)
    expect(Math.max(x, y) + size).toBeLessThanOrEqual(1)
  }
})

test('copy lens parameters, keep image ownership in the caller and protect cached poses', () => {
  const image = {}, zoom: [number, number] = [1, 2]
  const track = new ShotTrack([{ start: 0, image, zoom }, { start: 2, image, dissolve: 1 }], 4)
  zoom[0] = 4
  track.at(2)!.previous!.size = 1
  expect(track.at(0)?.current.size).toBe(1)
  expect(track.at(2)?.previous?.size).toBe(.5)
  expect(track.at(2)?.current.image).toBe(image)
})

test('reject out-of-image anchors, bad zoom, unordered shots and unsupported fades', () => {
  const first = { start: 1, image: 1 }
  for (const invalid of [{ anchor: [1.01, 0] }, { zoom: [.9, 1] }, { zoom: [1, Infinity] },
    { dissolve: .1 }, { dissolve: -1 }, { start: NaN }] as const) {
    expect(() => new ShotTrack([{ ...first, ...invalid }], 4)).toThrow(RangeError)
  }
  expect(() => new ShotTrack([first, first], 4)).toThrow(RangeError)
  expect(() => sunset(4, 1)).toThrow(RangeError)
})
