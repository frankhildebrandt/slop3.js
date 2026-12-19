import { expect, test } from 'vitest'
import { generator } from '../src/audio/signal.js'
import { RealFft } from '../src/audio/fft.js'

function noise(size: number, seed = 5) {
  const random = generator(seed)
  return Float32Array.from({ length: size }, () => random() * 2 - 1)
}

/** Reference transform straight from the definition. */
function bin(samples: Float32Array, k: number) {
  let x = 0, y = 0
  samples.forEach((value, i) => {
    const angle = -2 * Math.PI * (k * i % samples.length) / samples.length
    x += value * Math.cos(angle)
    y += value * Math.sin(angle)
  })
  return [x, y]
}

test.each([2, 4, 8, 64, 512, 1024])('%i samples match the discrete Fourier transform', size => {
  const samples = noise(size), fft = new RealFft(size)
  fft.transform(samples)
  expect(fft.real).toHaveLength(size / 2 + 1)
  for (let k = 0; k <= size / 2; k++) {
    const [x, y] = bin(samples, k)
    expect(fft.real[k]).toBeCloseTo(x, 9)
    expect(fft.imaginary[k]).toBeCloseTo(y, 9)
    expect(fft.magnitude(k)).toBeCloseTo(Math.hypot(x, y), 9)
  }
})

test('repeated calls leave the input and other instances alone', () => {
  const samples = noise(64), original = samples.slice()
  const first = new RealFft(64), second = new RealFft(64)
  first.transform(samples)
  const before = first.real.slice()
  second.transform(noise(64, 9))
  expect(first.real).toEqual(before)
  first.transform(noise(64, 9))
  expect(first.real).toEqual(second.real)
  first.transform(samples)
  expect(first.real).toEqual(before)
  expect(samples).toEqual(original)
})

test.each([0, 1, -8, 3, 1000, 8.5, NaN, Infinity])('rejects a size of %d', size => {
  expect(() => new RealFft(size)).toThrow(RangeError)
})

test('rejects a frame of another length', () => {
  const fft = new RealFft(8)
  expect(() => fft.transform(new Float32Array(7))).toThrow(RangeError)
  expect(() => fft.transform(new Float32Array(16))).toThrow(RangeError)
})
