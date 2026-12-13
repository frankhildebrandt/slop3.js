import { DataUtils } from 'three'
import { expect, test } from 'vitest'
import { projectCubeFaces } from '../src/three/sky-harmonics.js'

const SIZE = 8

function face(red: number, green = red, blue = red) {
  const pixels = new Uint16Array(SIZE * SIZE * 4)
  for (let i = 0; i < pixels.length; i += 4) {
    pixels.set([DataUtils.toHalfFloat(red), DataUtils.toHalfFloat(green), DataUtils.toHalfFloat(blue), DataUtils.toHalfFloat(1)], i)
  }
  return pixels
}

test('a uniform sky projects onto the constant band alone', () => {
  const { coefficients } = projectCubeFaces(Array.from({ length: 6 }, () => face(.5, .25, 1)), SIZE)
  const constant = .5 * .282095 * 4 * Math.PI
  expect(coefficients[0].x).toBeCloseTo(constant, 3)
  expect(coefficients[0].y).toBeCloseTo(constant / 2, 3)
  expect(coefficients[0].z).toBeCloseTo(constant * 2, 3)
  for (const coefficient of coefficients.slice(1)) expect(coefficient.length()).toBeLessThan(1e-3)
})

test.each(['+X', '-X', '+Y', '-Y', '+Z', '-Z'])('a bright %s face tilts the linear band toward it', direction => {
  const axis = 'XYZ'.indexOf(direction[1])
  const sign = direction[0] === '+' ? 1 : -1
  const bright = 2 * axis + Number(sign < 0)
  const faces = Array.from({ length: 6 }, (_, index) => face(index === bright ? 4 : .2))
  const { coefficients } = projectCubeFaces(faces, SIZE)
  const linear = [coefficients[3].x, coefficients[1].x, coefficients[2].x]
  expect(linear[axis] * sign).toBeGreaterThan(.5)
  for (const [i, value] of linear.entries()) if (i !== axis) expect(Math.abs(value)).toBeLessThan(1e-3)
})

test('the first texel of the +X face points toward +Y and +Z in WebGL readback order', () => {
  const faces = Array.from({ length: 6 }, () => face(0))
  faces[0][0] = DataUtils.toHalfFloat(1)
  const { coefficients } = projectCubeFaces(faces, SIZE)
  expect(coefficients[1].x / coefficients[3].x).toBeCloseTo(1 - 1 / SIZE)
  expect(coefficients[2].x / coefficients[3].x).toBeCloseTo(1 - 1 / SIZE)
})

test('a new projection overwrites the supplied light probe coefficients in place', () => {
  const target = projectCubeFaces(Array.from({ length: 6 }, () => face(1)), SIZE)
  const constant = target.coefficients[0]
  expect(projectCubeFaces(Array.from({ length: 6 }, () => face(0)), SIZE, target)).toBe(target)
  expect(target.coefficients[0]).toBe(constant)
  for (const coefficient of target.coefficients) expect(coefficient.lengthSq()).toBe(0)
})

test('invalid dimensions, missing faces and short buffers leave the previous projection intact', () => {
  const faces = Array.from({ length: 6 }, () => face(1))
  const target = projectCubeFaces(faces, SIZE)
  const previous = target.clone()
  for (const size of [0, -SIZE, 1.5, NaN]) {
    expect(() => projectCubeFaces(faces, size, target)).toThrow(RangeError)
  }
  expect(() => projectCubeFaces(faces.slice(1), SIZE, target)).toThrow(RangeError)
  faces[5] = faces[5].subarray(1)
  expect(() => projectCubeFaces(faces, SIZE, target)).toThrow(RangeError)
  expect(target.equals(previous)).toBe(true)
})
