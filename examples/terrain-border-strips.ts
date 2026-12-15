import { BorderStrips } from 'slop3.js/terrain/border-strips'

export function coast(east: number, radius: number) {
  const sea = new BorderStrips(4)
  sea.fit([{ x: -4, z: -4 }, { x: 0, z: 0 }], tile => tile)
  return sea.layout(east, 0, radius)
}
