import { grassPatch } from 'slop3.js/terrain/grass'

export function meadow(count: number, vigor: number) {
  const rows: number[] = []
  for (let x = 0; x < 6; x++) {
    grassPatch(rows, { x, y: 0, z: 0, count, vigor, scale: 1, style: 0 },
      (offset, lane) => (Math.imul(1 + x * 257 + offset * 11 + lane, 0x9e3779b1) >>> 0) / 2 ** 32)
  }
  return new Float32Array(rows)
}
