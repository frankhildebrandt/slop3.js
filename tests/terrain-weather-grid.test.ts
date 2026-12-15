import { expect, test } from 'vitest'
import { WeatherGrid } from '../src/terrain/weather-grid.js'

test('slide roof, heat and floor through diagonal moves and leave the last two channels in place', () => {
  const grid = new WeatherGrid(3)
  const data = new Float32Array(36)
  let reads = 0
  const roof = (x: number, z: number) => { reads++; return x + 10 * z }
  const hot = (x: number, z: number, y: number) => x === 2 && z === 1 && y === 12
  const floor = { data, write(i: number, x: number, z: number) { data[i * 4] = x; data[i * 4 + 1] = z } }
  expect(grid.scan({ x: 0, z: 0 }, roof, hot, floor)).toBe(true)
  data[2] = 99
  data[3] = 17
  expect(grid.scan({ x: 1, z: -1, dx: 1, dz: -1 }, roof, hot, floor)).toBe(true)
  expect(reads).toBe(14)
  expect([...grid.ceiling]).toEqual([-9, -8, -7, 1, 2, 3, 11, 12, 13])
  expect([...grid.hot]).toEqual([0, 0, 0, 0, 0, 0, 0, 255, 0])
  expect([...data.slice(0, 4)]).toEqual([1, -1, 99, 17])
  expect([...data.slice(28, 30)]).toEqual([2, 1])
  expect(grid.scan({ x: -1, z: 0, dx: -2, dz: 1 }, roof, hot, floor)).toBe(false)
  expect(reads).toBe(21)
  expect([...grid.ceiling]).toEqual([-1, 0, 1, 9, 10, 11, 19, 20, 21])
  expect(grid.hot.some(Boolean)).toBe(false)
})

test('rescan a jump beyond the grid and reject unsafe layouts', () => {
  const grid = new WeatherGrid(2)
  expect(grid.scan({ x: 5, z: 2, dx: 5, dz: 2 }, x => x)).toBe(false)
  expect([...grid.ceiling]).toEqual([5, 6, 5, 6])
  expect(() => new WeatherGrid(0)).toThrow(RangeError)
  expect(() => grid.scan({ x: 0, z: 0 }, () => 1, undefined, { data: new Float32Array(2), write() {} })).toThrow(RangeError)
  expect(() => grid.scan({ x: 0, z: 0, dx: 1, dz: .5 }, () => 1)).toThrow(RangeError)
})
