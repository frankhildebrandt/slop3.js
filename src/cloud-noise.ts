/** Fill the 64³ single-channel repeat texture used by cloudField. The sampler returns values in [0, 1). */
export function cloudNoise(sample: (x: number, y: number, z: number) => number) {
  const size = 64
  const bytes = new Uint8Array(size ** 3)
  for (let z = 0; z < size; z++) for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    bytes[x + size * (y + z * size)] = Math.floor(sample(x, y, z) * 256)
  }
  return bytes
}
