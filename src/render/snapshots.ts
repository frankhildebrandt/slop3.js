export interface Snapshots<T> {
  snapshots: ({ revision: number, value?: T } | undefined)[]
  release: number[]
}

/** Use a separate sender for each ordered channel. Revisions must be unique across all objects. */
export class SnapshotSender {
  private readonly remote = new Map<number, number>()
  private bytes = 0

  constructor(private readonly capacity: number, private readonly limit: number) {
    if (!Number.isSafeInteger(capacity) || capacity < 1 || !Number.isSafeInteger(limit) || limit < 0) {
      throw new RangeError('Expected positive capacity and a nonnegative byte limit.')
    }
  }

  /** Build one transfer list, retaining only sizes on the sending side. */
  prepare<T extends object>(revisions: readonly (number | undefined)[], load: (revision: number, index: number) => T,
    transfer: (value: T) => readonly ArrayBuffer[]): Snapshots<T> & { buffers: ArrayBuffer[] } {
    return this.prepareFrom(revisions, key => key, (key, index) => load(key!, index), transfer)
  }

  /** Project a window directly. An undefined revision leaves its position empty. */
  prepareFrom<S, T extends object>(sources: readonly S[], key: (source: S) => number | undefined,
    load: (source: S, index: number) => T, transfer: (value: T) => readonly ArrayBuffer[]) {
    const snapshots: Snapshots<T>['snapshots'] = new Array(sources.length)
    let buffers: Set<ArrayBuffer> | undefined
    let fresh: number[] | undefined
    try {
      for (let i = 0; i < sources.length; i++) {
        const source = sources[i], revision = key(source)
        if (revision === undefined) {
          snapshots[i] = undefined
          continue
        }
        const known = this.remote.get(revision)
        if (known !== undefined) {
          this.remote.delete(revision)
          this.remote.set(revision, known)
          snapshots[i] = { revision }
          continue
        }
        const value = load(source, i)
        const list = transfer(value)
        buffers ??= new Set()
        let bytes = 0
        for (const buffer of list.length > 1 ? new Set(list) : list) {
          bytes += buffer.byteLength
          buffers.add(buffer)
        }
        fresh ??= []
        fresh.push(revision)
        this.remote.set(revision, bytes)
        this.bytes += bytes
        snapshots[i] = { revision, value }
      }
    } catch (error) {
      for (const revision of fresh ?? []) {
        this.bytes -= this.remote.get(revision)!
        this.remote.delete(revision)
      }
      throw error
    }
    const release: number[] = []
    if (!buffers) return { snapshots, release, buffers: [] as ArrayBuffer[] }
    for (const [revision, bytes] of this.remote) {
      if (this.remote.size <= this.capacity && this.bytes <= this.limit) break
      this.remote.delete(revision)
      this.bytes -= bytes
      release.push(revision)
    }
    return { snapshots, release, buffers: [...buffers] }
  }
}

/** Resolve references before releasing entries, even for a job larger than the cache. */
export class SnapshotReceiver<T extends object> {
  private readonly stored = new Map<number, T>()

  resolve({ snapshots, release }: Snapshots<T>) {
    const values = snapshots.map(snapshot => {
      if (!snapshot) return
      const { revision, value } = snapshot
      if (value !== undefined) this.stored.set(revision, value)
      const data = this.stored.get(revision)
      if (data === undefined) throw new Error('Missing snapshot for revision ' + revision)
      return data
    })
    for (const revision of release) this.stored.delete(revision)
    return values
  }
}
