import { WeatherGrid } from 'slop3.js/terrain/weather-grid'

export function rainRoof(offset: number, snowLine: number) {
  const grid = new WeatherGrid(10)
  const roof = (x: number, z: number) => 2 + Math.cos(x * .6) + Math.sin(z * .8)
  const warm = (_x: number, _z: number, height: number) => height < snowLine
  grid.scan({ x: 0, z: 0 }, roof, warm)
  grid.scan({ x: offset, z: 0, dx: offset, dz: 0 }, roof, warm)
  return grid
}
