type Pixels = Uint8Array<ArrayBuffer>

/** Keep the visible byte buffer attached while one worker owns a spare. */
export class Exchange<T extends NonNullable<unknown>> {
  private sequence = 0
  private pending?: { id: number, context: T, front: Pixels }
  private spare?: Pixels

  get busy() { return this.pending !== undefined }

  /** Invalidate outstanding replies on resize, world replacement or worker failure. */
  reset() {
    this.pending = undefined
    this.spare = undefined
  }

  /** Transfer only the returned pixels. Keep the current front until a matching result arrives. */
  begin(front: Pixels, context: T) {
    if (this.busy) throw new Error('A buffer is already in flight.')
    if (!front.length || front.length !== front.buffer.byteLength) throw new RangeError('Expected a whole byte buffer.')
    const id = ++this.sequence
    const pixels = this.spare?.length === front.length && this.spare.buffer !== front.buffer
      ? this.spare : new Uint8Array(front.length)
    this.spare = undefined
    this.pending = { id, context, front }
    return { id, pixels }
  }

  /** Swap to the returned pixels only when this returns a context. Retry an idle exchange on an invalid reply. */
  finish(id: number, pixels: Pixels, front: Pixels) {
    const work = this.pending
    if (!work || work.id !== id) return
    this.pending = undefined
    if (work.front !== front || pixels.buffer === front.buffer || pixels.length !== front.length ||
      pixels.length !== pixels.buffer.byteLength) return
    this.spare = front
    return work.context
  }
}
