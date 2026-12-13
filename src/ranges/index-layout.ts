import type { Span } from './range-pool.js'

type Placement = { start: number, pass: number }
type Copy = (source: number, target: number, count: number) => void

/** One persistent, non-overlapping destination in a page's index buffer. All offsets count indices. */
export class IndexLayout {
  private placements = new WeakMap<Span, Placement>()
  private pass = 0
  private buffer?: object
  private cursor = 0
  private readonly end

  constructor(private readonly base: number, capacity: number) {
    this.end = base + capacity
  }

  begin() {
    this.cursor = this.base
    this.pass++
  }

  fits(count: number) { return this.cursor + count <= this.end }

  /** A freed span may be replaced at the same address. Only its original handle proves identity. */
  private previous(span: Span) {
    const location = this.placements.get(span)
    return location?.pass === this.pass - 1 ? location.start : -1
  }

  /** Align either edge of a run with last pass's data, e.g. when culling removes its first section. */
  start(spans: readonly Span[], count: number) {
    const head = this.previous(spans[0])
    const last = spans[spans.length - 1]
    const tail = this.previous(last) + last.count - count
    const limit = this.end - count
    const first = head >= this.cursor && head <= limit ? head : this.cursor
    if (tail < this.cursor || tail > limit || tail === first) return first
    let offset = 0, advantage = 0
    for (const span of spans) {
      const candidate = this.previous(span) - offset
      if (candidate === first) advantage--
      if (candidate === tail) advantage++
      offset += span.count
    }
    return advantage > 0 ? tail : first
  }

  /** Validate every span, merging only consecutive misses that are adjacent in both buffers. */
  write(spans: readonly Span[], start: number, buffer: object, copy: Copy) {
    if (buffer !== this.buffer) {
      this.buffer = buffer
      this.placements = new WeakMap()
    }
    let source = 0, length = 0
    for (const span of spans) {
      const previous = this.placements.get(span)
      const hit = previous?.pass === this.pass - 1 && previous.start === start
      if (length && (hit || span.start !== source + length)) {
        copy(source, start - length, length)
        length = 0
      }
      if (!hit) {
        if (!length) source = span.start
        length += span.count
      }
      if (previous) {
        previous.start = start
        previous.pass = this.pass
      } else this.placements.set(span, { start, pass: this.pass })
      start += span.count
    }
    if (length) copy(source, start - length, length)
    this.cursor = start
  }
}
