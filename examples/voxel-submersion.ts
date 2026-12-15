import { liquidSurface } from 'slop3.js/voxel/submersion'

export function waterline(eye: number, tide: number) {
  const top = Math.floor(tide)
  return liquidSurface([.5, eye, .5], (_, y) => Number(y <= top),
    12, id => id === 1, () => tide - top)
}
