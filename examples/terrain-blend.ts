import { blendGrid } from 'slop3.js/terrain/blend'

export function slope(span: number, step: number, corner: boolean) {
  return blendGrid(span, step, (x, z) => {
    if (x === -1 && (!corner || z === -1)) return 'near'
    return x === 1 || z === 1 ? 'far' : 'blend'
  }, (x, z, weight, rim) => ({ x, z, weight, rim }))
}
