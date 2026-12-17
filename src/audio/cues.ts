type Resolve<Group, Cue> = (group: Group, cue: Cue, signal: AbortSignal) => Promise<string | undefined>

/** Play one cue at a time, retaining a paused track and dropping stale selections on group changes. */
export class CuePlayer<Group, Cue> {
  private group?: Group
  private loading?: AbortController
  private paused = false
  private nextCueAt = 0

  constructor(private readonly media: HTMLAudioElement, private readonly resolve: Resolve<Group, Cue>,
    private readonly pauseMs = 0) {
    media.preload = 'none'
    media.loop = false
    media.addEventListener('ended', this.finish)
    media.addEventListener('error', this.finish)
  }

  select(group: Group, cue: Cue) {
    if (group !== this.group) {
      this.stop()
      this.group = group
    }
    if (this.loading || this.media.hasAttribute('src') || performance.now() < this.nextCueAt) return
    const request = this.loading = new AbortController()
    void this.resolve(group, cue, request.signal).then(source => {
      if (this.loading !== request) return
      if (!source) return this.finish()
      this.loading = undefined
      this.media.src = source
      this.activate()
    }).catch(() => {
      if (this.loading === request) this.finish()
    })
  }

  dispose() {
    this.media.removeEventListener('ended', this.finish)
    this.media.removeEventListener('error', this.finish)
    this.stop()
  }

  /** Pause playback while keeping the selected track and its position. */
  setPaused(paused: boolean) {
    this.paused = paused
    if (paused) {
      if (!this.media.paused) this.media.pause()
    } else this.activate()
  }

  stop() {
    this.nextCueAt = 0
    this.loading?.abort()
    this.loading = undefined
    if (!this.media.hasAttribute('src')) return
    this.media.pause()
    this.media.removeAttribute('src')
    this.media.load()
  }

  activate() {
    if (this.paused || !this.media.paused || !this.media.hasAttribute('src')) return
    const source = this.media.src
    void this.media.play().catch((error: DOMException) => {
      if (error.name === 'AbortError' || error.name === 'NotAllowedError') return
      if (source === this.media.src) this.finish()
    })
  }

  private finish = () => {
    this.stop()
    this.nextCueAt = performance.now() + this.pauseMs
  }
}
