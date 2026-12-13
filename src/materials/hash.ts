export function hashAt(x: number, y: number, z: number, seed: number): number {
  let hash = seed ^ Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177)
  hash = Math.imul(hash ^ hash >>> 16, 2246822519)
  return ((hash ^ hash >>> 13) >>> 0) / 4294967296
}
