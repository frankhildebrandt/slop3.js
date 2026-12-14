import type { Span } from './range-pool.js'

/** Convert local mesh indices to page offsets once, without mutating the caller's array. */
export function rebase(source: Uint32Array<ArrayBuffer>, vertices: Span) {
  const target = vertices.start ? new Uint32Array(source.length) : source
  for (let i = 0; i < source.length; i++) {
    if (source[i] >= vertices.count) throw new RangeError('Index outside the uploaded mesh.')
    if (vertices.start) target[i] = vertices.start + source[i]
  }
  return target
}
