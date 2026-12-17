/** Keep compressed, versioned sound files across page loads. */
export class SampleFiles<Clip extends string> {
  private cache?: Promise<Cache | undefined>

  constructor(private readonly url: (clip: Clip) => string, private readonly version = '',
    private readonly prefix = 'slop3-audio:') {
    if (!prefix) throw new RangeError('Provide a cache namespace.')
  }

  async read(clip: Clip): Promise<ArrayBuffer | undefined> {
    const url = this.url(clip)
    const cache = await (this.cache ??= this.open())
    const cached = await cache?.match(url).catch(() => undefined)
    if (cached) {
      const bytes = await cached.arrayBuffer().catch(() => undefined)
      if (bytes?.byteLength) return bytes
    }
    const response = await fetch(url, { cache: this.version ? 'force-cache' : 'default' })
    if (!response.ok || response.headers.get('content-type')?.startsWith('text/html')) return
    if (cache) void cache.put(url, response.clone()).catch(() => undefined)
    const bytes = await response.arrayBuffer()
    return bytes.byteLength ? bytes : undefined
  }

  private async open() {
    try {
      if (!this.version || !globalThis.caches) return
      const name = this.prefix + this.version
      const cache = await caches.open(name)
      void this.evictOld().catch(() => undefined)
      return cache
    } catch { return undefined }
  }

  private async evictOld() {
    const versions = (await caches.keys()).filter(name => name.startsWith(this.prefix))
    await Promise.all(versions.filter(name => name !== this.prefix + this.version).slice(0, -1).map(name => caches.delete(name)))
  }
}
