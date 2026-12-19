import { expect, test } from 'vitest'
import { SpectrumCurve } from '../src/audio/spectrum-curve.js'

const sampleRate = 44100

function tone(hz: number, gain = 1, rate = sampleRate) {
  return Float32Array.from({ length: rate }, (_, i) => gain * Math.sin(2 * Math.PI * hz * i / rate))
}

const loudest = (curve: Float32Array) => curve.indexOf(Math.max(...curve))

test.each([8000, 22050, 44100, 96000])('places tones on the same logarithmic axis at %i Hz', rate => {
  const analyzer = new SpectrumCurve(rate, { size: 8192, lowestHz: 50, highestHz: 3200, points: 60, slopeDb: 0 })
  for (const hz of [100, 440, 1000, 3000]) {
    const expected = 10 * Math.log2(hz / 50)
    expect(Math.abs(loudest(analyzer.read(tone(hz, .5, rate), .5)) + .5 - expected), hz + ' Hz').toBeLessThanOrEqual(1)
  }
})

test('a full-scale sine reaches 1 and each 6 dB less lowers the curve by the same step', () => {
  const analyzer = new SpectrumCurve(sampleRate, { quietestDb: -60, slopeDb: 0 })
  const hz = 24 * sampleRate / 1024
  const peaks = [1, .5, .25, .125].map(gain => Math.max(...analyzer.read(tone(hz, gain), .5)))
  peaks.forEach((peak, i) => expect(peak).toBeCloseTo(1 - i * 20 * Math.log10(2) / 60, 3))
})

test('the slope lifts high notes by decibels per octave', () => {
  const options = { lowestHz: 100, highestHz: 1600, points: 64, quietestDb: -100 }
  const samples = tone(800, .01)
  const flat = new SpectrumCurve(sampleRate, { ...options, slopeDb: 0 }).read(samples, .5)
  const tilted = new SpectrumCurve(sampleRate, { ...options, slopeDb: 5 }).read(samples, .5)
  expect(tilted[48] - flat[48]).toBeCloseTo(.15)
})

test('silence, an empty recording and positions outside it yield zeros', () => {
  const analyzer = new SpectrumCurve(sampleRate)
  const samples = tone(440)
  for (const curve of [analyzer.read(new Float32Array(4096), .05), analyzer.read(new Float32Array(), 0),
    analyzer.read(samples, -1), analyzer.read(samples, 3), analyzer.read(samples, NaN)]) {
    expect(curve.every(value => value === 0)).toBe(true)
  }
})

test('both ends of a recording and clips shorter than a frame stay audible', () => {
  const analyzer = new SpectrumCurve(sampleRate)
  const samples = tone(440)
  for (const [clip, seconds] of [[samples, 0], [samples, 1], [samples.subarray(0, 300), .003]] as const) {
    const curve = analyzer.read(clip, seconds)
    expect(Math.max(...curve)).toBeGreaterThan(.5)
    expect(curve.every(value => value >= 0 && value <= 1)).toBe(true)
  }
})

test('notes above half the sample rate stay at zero without moving the axis', () => {
  const analyzer = new SpectrumCurve(6000, { lowestHz: 750, highestHz: 12000, points: 40, quietestDb: -120 })
  const curve = analyzer.read(tone(1500, 1, 6000), .5)
  expect(Math.abs(loudest(curve) - 10)).toBeLessThanOrEqual(1)
  expect(curve.every(value => Number.isFinite(value))).toBe(true)
  expect(curve.subarray(20).every(value => value === 0)).toBe(true)
})

test('instances with different settings do not disturb each other', () => {
  const first = new SpectrumCurve(sampleRate), second = new SpectrumCurve(8000, { size: 256, points: 12 })
  const curve = first.read(tone(440), .5), before = curve.slice()
  expect(second.read(tone(900, 1, 8000), .5)).toHaveLength(12)
  expect(curve).toEqual(before)
  expect(first.read(tone(440), .5)).toBe(curve)
})

test('rejects settings without a usable axis', () => {
  expect(() => new SpectrumCurve(0)).toThrow(RangeError)
  for (const options of [{ lowestHz: 0 }, { lowestHz: 4000 }, { highestHz: Infinity }, { quietestDb: 0 }, { size: 1000 }, { points: -1 }]) {
    expect(() => new SpectrumCurve(sampleRate, options), JSON.stringify(options)).toThrow(RangeError)
  }
})
