import { checkIdentifier } from './identifier.js'

/** Declare column-major mat4x4f fields followed by vec4f fields, all aligned to 16 bytes. */
export function uniformLayout<M extends string = never, V extends string = never>(
  name: string, { matrices = [], vectors = [] }: { matrices?: readonly M[], vectors?: readonly V[] },
) {
  checkIdentifier(name)
  const keys = [...matrices, ...vectors]
  if (!keys.length || new Set(keys).size !== keys.length) throw new RangeError('Expected unique uniform fields.')
  keys.forEach(checkIdentifier)
  const matrixOffsets: Record<string, number> = Object.create(null)
  const vectorOffsets: Record<string, number> = Object.create(null)
  const fields: string[] = []
  let length = 0
  for (const key of matrices) {
    fields.push(key + ': mat4x4f,')
    matrixOffsets[key] = length
    length += 16
  }
  for (const key of vectors) {
    fields.push(key + ': vec4f,')
    vectorOffsets[key] = length
    length += 4
  }

  /** Allocate one reusable CPU block. Upload its data to a caller-owned uniform buffer. */
  function create() {
    const data = new Float32Array(length)
    return {
      data,
      matrix(key: M, value: ArrayLike<number>) {
        const i = matrixOffsets[key]
        if (i === undefined || value.length !== 16) throw new RangeError('Expected a matrix field and 16 values.')
        data.set(value, i)
      },
      set(key: V, x: number, y: number, z: number, w: number) {
        const i = vectorOffsets[key]
        if (i === undefined) throw new RangeError('Unknown vector field: ' + key)
        data[i] = x
        data[i + 1] = y
        data[i + 2] = z
        data[i + 3] = w
      },
    }
  }

  return {
    wgsl: 'struct ' + name + ' {\n  ' + fields.join('\n  ') + '\n}',
    byteLength: length * Float32Array.BYTES_PER_ELEMENT,
    create,
  }
}
