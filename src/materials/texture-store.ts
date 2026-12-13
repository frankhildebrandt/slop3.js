import { checkBudget, mapBytes, type PixelMaps } from './cache-bytes.js'

/** One persistent, replaceable revision per namespace. Storage failures and timeouts behave like a cache miss. */
export class TextureStore<T extends PixelMaps = PixelMaps> {
  constructor(private readonly namespace: string, private readonly maxBytes: number, private readonly timeoutMs = 1500) {
    checkBudget(maxBytes)
    if (!namespace) throw new RangeError('Expected a texture namespace.')
    if (!(timeoutMs > 0 && Number.isFinite(timeoutMs))) throw new RangeError('Expected a positive timeout.')
  }

  /** Include recipe version, seed, dimensions and requested channels in the key. Check the returned layout before use. */
  async load(key: string): Promise<T | undefined> {
    if (!this.maxBytes) return
    const record = await this.run<{ maps: T; bytes: number }>('readonly', store => store.get(key))
    if (record && record.bytes > 0 && record.bytes <= this.maxBytes && mapBytes(record.maps) === record.bytes) {
      return record.maps
    }
  }

  /** Replace the old revision atomically. Keep the input buffers intact until the write completes. */
  async save(key: string, maps: T): Promise<boolean> {
    const bytes = mapBytes(maps)
    if (!bytes || bytes > this.maxBytes) return false
    const saved = await this.run('readwrite', store => {
      store.clear()
      return store.put({ maps, bytes }, key)
    })
    return saved === key
  }

  async clear(): Promise<void> {
    await this.run('readwrite', store => store.clear())
  }

  /** Wait for commit, including quota checks. A late open must never start work after an earlier timeout. */
  private run<R>(mode: IDBTransactionMode, start: (store: IDBObjectStore) => IDBRequest<R>) {
    return new Promise<R | undefined>(resolve => {
      let finished = false
      let transaction: IDBTransaction | undefined
      const finish = (value?: R) => {
        finished = true
        clearTimeout(timer)
        resolve(value)
      }
      const cancel = () => {
        try { transaction?.abort() } catch { /* The transaction has already finished. */ }
        finish()
      }
      const timer = setTimeout(cancel, this.timeoutMs)
      try {
        const open = indexedDB.open('slop3.js/textures/' + this.namespace, 1)
        open.onerror = open.onblocked = cancel
        open.onupgradeneeded = () => {
          if (finished) open.transaction?.abort()
          else open.result.createObjectStore('textures')
        }
        open.onsuccess = () => {
          const db = open.result
          try {
            if (finished) return
            transaction = db.transaction('textures', mode)
            transaction.onabort = () => finish()
            const request = start(transaction.objectStore('textures'))
            transaction.oncomplete = () => finish(request.result)
          } catch {
            cancel()
          } finally {
            db.close()
          }
        }
      } catch {
        cancel()
      }
    })
  }
}
