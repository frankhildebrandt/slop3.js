import { checkBudget, mapBytes, type PixelMaps } from './cache-bytes.js'

export { TextureStore } from './texture-store.js'
export { compressPixels, expandPixels } from './compression.js'

/** Byte-bounded LRU of finished maps. Treat shared results as immutable and include all recipe inputs in the key. */
export class TextureCache<T extends PixelMaps = PixelMaps> {
  private readonly entries = new Map<string, { maps: T; bytes: number }>()
  private used = 0

  constructor(private readonly maxBytes: number) {
    checkBudget(maxBytes)
  }

  get bytes() { return this.used }
  get size() { return this.entries.size }

  private remove(key: string) {
    const entry = this.entries.get(key)
    if (entry) {
      this.entries.delete(key)
      this.used -= entry.bytes
    }
  }

  /** A transfer to a worker detaches the original array. Discard the entire entry on the next lookup. */
  get(key: string): T | undefined {
    const entry = this.entries.get(key)
    if (!entry) return
    if (mapBytes(entry.maps) !== entry.bytes) {
      this.remove(key)
      return
    }
    this.entries.delete(key)
    this.entries.set(key, entry)
    return entry.maps
  }

  /** Replace the key, leaving unrelated entries in place if the new result cannot fit. */
  set(key: string, maps: T): boolean {
    this.remove(key)
    const bytes = mapBytes(maps)
    if (!bytes || bytes > this.maxBytes) return false
    while (this.used + bytes > this.maxBytes) this.remove(this.entries.keys().next().value!)
    this.entries.set(key, { maps, bytes })
    this.used += bytes
    return true
  }

  getOrCreate(key: string, create: () => T): T {
    const hit = this.get(key)
    if (hit) return hit
    const maps = create()
    this.set(key, maps)
    return maps
  }

  clear() {
    this.entries.clear()
    this.used = 0
  }
}
