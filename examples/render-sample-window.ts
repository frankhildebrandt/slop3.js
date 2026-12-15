import { SampleWindow } from 'slop3.js/render/sample-window'

export function moveGrid(east: number, south: number) {
  const world = {}
  const grid = new SampleWindow(2, .25)
  grid.advance(world, 0, 0, 0, 0, 7)
  return grid.advance(world, east, south, .05, 0, 7)
}
