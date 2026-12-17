const EMPTY = 0x7fffffff

/** An immutable table of key / packed-height-and-block pairs, shared as one transferable buffer. */
export function packPaths(paths: Iterable<[number, number, number]>) {
  const entries = Array.from(paths)
  const table = new Int32Array(Math.ceil(entries.length * 1.5) * 2).fill(EMPTY)
  for (const [key, height, block] of entries) {
    if (!Number.isInteger(key) || key < -0x80000000 || key >= EMPTY ||
      !Number.isInteger(height) || height < -32768 || height > 32767 ||
      !Number.isInteger(block) || block < 0 || block > 65535) throw new RangeError('Path entry exceeds packed range.')
    const index = slot(table, key)
    table[index] = key
    table[index + 1] = (height << 16) | block
  }
  return table
}

/** Multiply into high bits to keep adjacent rows spaced apart during linear probing. */
function slot(table: Int32Array, key: number) {
  let index = Math.floor((Math.imul(key, 0x9e3779b1) >>> 0) / 0x100000000 * (table.length / 2)) * 2
  const first = index
  while (table[index] !== EMPTY && table[index] !== key) {
    index += 2
    if (index === table.length) index = 0
    if (index === first) throw new RangeError('A path table must have spare slots.')
  }
  return index
}

export function pathAt(table: Int32Array, key: number): [height: number, block: number] | undefined {
  if (!table.length) return
  if (table.length % 2) throw new RangeError('Expected paired path entries.')
  const index = slot(table, key)
  if (table[index] === EMPTY) return
  const packed = table[index + 1]
  return [packed >> 16, packed & 0xffff]
}
