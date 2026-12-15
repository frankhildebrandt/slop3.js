import { MistFloor } from 'slop3.js/terrain/mist-floor'

export function shelter(roof: number) {
  const mist = new MistFloor(1, {
    minY: 0, maxY: 32, scan: 24, ground: () => 1,
    canopy: id => id === 2, solid: id => id === 1, liquid: () => false,
  })
  mist.write(0, {
    contains: () => true,
    voxelAt: (_, y) => y === 0 ? 1 : y === roof - 1 ? 2 : 0,
  }, 0, 0, roof, true)
  return mist.data
}
