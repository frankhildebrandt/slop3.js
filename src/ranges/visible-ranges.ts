import type { Span } from './range-pool.js'

export const bucketSize = 256

/** Bucket pointers grow left and range records grow right. A single upload covers only the used portion. */
export class VisibleRanges {
  data: Uint32Array<ArrayBuffer>
  readonly buckets
  private cursor = 0
  private next: number
  offset: number

  constructor(private readonly capacity: number, maxRanges: number) {
    this.buckets = Math.ceil(capacity / bucketSize)
    this.offset = this.next = this.buckets
    this.data = new Uint32Array(this.buckets + 2 * maxRanges)
  }

  get length() { return this.next - this.offset }

  begin() {
    this.cursor = 0
    this.offset = this.next = this.buckets
  }

  fits(count: number, ranges: number) {
    return this.cursor + count <= this.capacity && this.next + 2 * ranges <= this.data.length
  }

  /** Store exclusive ends and unsigned source offsets. Addition in the shader also wraps at 32 bits. */
  start(spans: readonly Span[]) {
    const start = this.cursor
    for (const span of spans) {
      const end = this.cursor + span.count
      const offset = this.buckets - Math.ceil(end / bucketSize)
      this.data.fill(this.next, offset, this.offset)
      this.offset = offset
      this.data[this.next++] = end
      this.data[this.next++] = span.start - this.cursor
      this.cursor = end
    }
    return start
  }

  dispose() {
    this.data = new Uint32Array(0)
  }
}
