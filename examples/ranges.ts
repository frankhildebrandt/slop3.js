import { RangePool } from 'slop3.js/ranges'

/** Allocate element offsets for two independent meshes and reuse the first gap. */
export function allocate() {
  const pool = new RangePool(128)
  const a = pool.take(64)
  const b = pool.take(48)
  if (!a || !b) throw new Error('Page full')
  pool.release(a)
  const c = pool.take(32)
  return { pool, b, c }
}
