import { meshLight } from 'slop3.js/lighting/mesh'

export function terrace(sun: number) {
  return meshLight({
    positions: [0,1,0, 1,1,0, 0,1,1],
    normals: [0,1,0, 0,1,0, 0,1,0],
    indices: [0,1,2],
  }, 0, { exposure: (_, y) => y > 1 ? sun : 0 })
}
