import { hashAt } from './hash.js'

/** Accumulate periodic noise octaves with finer features at each native resolution. */
export function addGrain(output: Uint8Array | Uint8ClampedArray, size: number, channel: number, xCells: number, yCells: number,
  seed: number, gain: number) {
  if (!Number.isInteger(size) || size < 1 || output.length !== size * size * 4 ||
      !Number.isInteger(channel) || channel < 0 || channel > 3 ||
      !Number.isInteger(xCells) || !Number.isInteger(yCells) || xCells < 1 || yCells < 1 || xCells > size || yCells > size) {
    throw new RangeError('Expected square RGBA pixels, a channel from 0 to 3 and a lattice no larger than the image.')
  }
  const lattice = Float32Array.from({ length: xCells * yCells }, (_, index) =>
    hashAt(index % xCells, Math.floor(index / xCells), 0, seed) - .5)
  const interpolate = (a: number, b: number, t: number) => a + (b - a) * t
  const ramp = (t: number) => t * t * (3 - 2 * t)
  const xi = new Uint32Array(size), blends = new Float32Array(size)
  for (let x = 0; x < size; x++) {
    const p = (x + .5) * xCells / size
    xi[x] = Math.floor(p)
    blends[x] = ramp(p - xi[x])
  }
  for (let y = 0; y < size; y++) {
    const p = (y + .5) * yCells / size
    const row = Math.floor(p), mix = ramp(p - row)
    const top = row * xCells, bottom = ((row + 1) % yCells) * xCells
    for (let x = 0; x < size; x++) {
      const a = xi[x], b = (a + 1) % xCells
      const value = interpolate(interpolate(lattice[top + a], lattice[top + b], blends[x]),
        interpolate(lattice[bottom + a], lattice[bottom + b], blends[x]), mix)
      const target = (y * size + x) * 4 + channel
      output[target] = Math.max(0, Math.min(255, output[target] + Math.round(value * gain)))
    }
  }
}
