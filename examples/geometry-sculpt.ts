import { sculpt } from 'slop3.js/geometry/sculpt'

export const fold = sculpt({
  points: [0, 0, .8, -1, 0, 0, 0, 1, 0, 1, 0, 0],
  triangles: [0, 2, 1, 0, 0, 3, 2, 1],
  tones: [144, 108, 128, 128],
}, [{ r: .2, g: .8, b: .7 }, { r: .9, g: .4, b: .1 }], {
  scale: [-1, 1, 1], smooth: true, blendSwatches: true,
})
