export interface Span {
  readonly start: number
  readonly count: number
}

function checkLength(count: number) {
  if (!Number.isSafeInteger(count) || count <= 0) throw new RangeError('Expected a positive integer length.')
}

/** Allocate contiguous element ranges without moving any live allocations. */
export class RangePool {
  private readonly free: Span[]
  private readonly live = new Set<Span>()

  constructor(capacity: number) {
    checkLength(capacity)
    this.free = [{ start: 0, count: capacity }]
  }

  get empty() { return this.live.size === 0 }

  /** Take the first range large enough and retain any unused suffix. */
  take(count: number): Span | undefined {
    checkLength(count)
    const index = this.free.findIndex(span => span.count >= count)
    if (index < 0) return
    const range = this.free[index]
    const span = Object.freeze({ start: range.start, count })
    if (range.count === count) this.free.splice(index, 1)
    else this.free[index] = { start: range.start + count, count: range.count - count }
    this.live.add(span)
    return span
  }

  /** Only the original handle can release a range, even after its offsets have been reused. */
  release(span: Span) {
    if (!this.live.delete(span)) throw new RangeError('Unknown or already released range.')
    let index = 0
    while (index < this.free.length && this.free[index].start < span.start) index++
    const left = this.free[index - 1], right = this.free[index]
    let start = span.start, end = span.start + span.count
    let from = index, to = index
    if (left && left.start + left.count === start) {
      start = left.start
      from--
    }
    if (right && end === right.start) {
      end += right.count
      to++
    }
    this.free.splice(from, to - from, { start, count: end - start })
  }
}
