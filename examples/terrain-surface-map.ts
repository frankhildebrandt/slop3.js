import { surfaceMap, sampleSurface, belowSurface } from 'slop3.js/terrain/surface-map'

export function reliefMap(side: number, heights: Int16Array, stride: number) {
  const map = surfaceMap({ side, rows: side, step: 1, heights }, {
    base: -100, stride,
    paint(i, rgba, start) {
      const h = heights[i]
      rgba.set(h < 0 ? [28, 94, 154] : h > 14 ? [255, 234, 180] : [32, 198, 150], start)
    },
  })
  return {
    map,
    read: (x: number, z: number) => sampleSurface(map, x, z),
    submerged: (level: number) => belowSurface(map, 0, 0, side - 1, level),
  }
}
