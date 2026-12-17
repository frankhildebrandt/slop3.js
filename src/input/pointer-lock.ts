interface KeyboardLock {
  lock?(codes: string[]): Promise<void>
  unlock?(): void
}

/** Find the window allowed to request Chromium's Keyboard Lock for a same-origin iframe. */
function fullscreenHost() {
  try {
    const host = window.top
    return host ? { window: host, keyboard: (host.navigator as Navigator & { keyboard?: KeyboardLock }).keyboard } : undefined
  } catch {
    return undefined
  }
}

export interface LockEvents {
  locked(): void
  lost(): void
  unavailable(): void
  keyboardUnavailable?(): void
  onMenuKey?(event: KeyboardEvent): void
  keys?: readonly string[]
  timeoutMs?: number
}

/** Coordinate pointer lock with optional keyboard capture in a same-origin fullscreen host. */
export class PointerLock {
  private readonly lifetime = new AbortController()
  private generation = 0
  private waiting = false
  private timeout?: number
  private readonly host = fullscreenHost()
  private keyboardRequest?: Promise<void>

  constructor(private readonly canvas: HTMLCanvasElement, private readonly events: LockEvents) {
    const { signal } = this.lifetime
    document.addEventListener('pointerlockchange', () => {
      if (document.pointerLockElement === canvas) {
        if (!this.waiting) {
          document.exitPointerLock()
          return
        }
        this.clear()
        this.updateKeyboardLock()
        this.events.locked()
      } else {
        this.updateKeyboardLock()
        this.events.lost()
      }
    }, { signal })
    document.addEventListener('pointerlockerror', () => this.failure(), { signal })
    document.addEventListener('fullscreenchange', this.updateKeyboardLock, { signal })
  }

  get supported() { return typeof this.canvas.requestPointerLock === 'function' }
  get active() { return document.pointerLockElement === this.canvas }
  get fullscreenAvailable() {
    return this.supported && document.fullscreenEnabled && !document.fullscreenElement
  }

  fullscreen() {
    const options: FullscreenOptions & { keyboardLock: 'browser' } = { keyboardLock: 'browser' }
    return document.documentElement.requestFullscreen(options)
  }

  request() {
    if (this.waiting || this.active || this.lifetime.signal.aborted) return
    const generation = ++this.generation
    this.waiting = true
    this.timeout = window.setTimeout(() => this.failure(), this.events.timeoutMs ?? 900)
    if (!this.supported) {
      this.failure()
      return
    }
    try {
      const pending = this.canvas.requestPointerLock()
      if (pending) void pending.catch(() => {
        if (generation === this.generation) this.failure()
      })
    } catch {
      this.failure()
    }
  }

  release() {
    this.clear()
    this.releaseKeyboardLock()
    if (this.active) document.exitPointerLock()
  }

  /** Remove listeners, cancel outstanding callbacks and release owned locks. */
  dispose() {
    this.lifetime.abort()
    this.release()
  }

  private updateKeyboardLock = () => {
    if (!this.active || !document.fullscreenElement) {
      this.releaseKeyboardLock()
      return
    }
    const host = this.host?.window
    if (host && host !== window && this.events.onMenuKey) host.addEventListener('keydown', this.events.onMenuKey, true)
    if (this.keyboardRequest || !this.events.keys?.length) return
    const request = this.host?.keyboard?.lock?.([...this.events.keys])
    this.keyboardRequest = request
    void request?.catch(() => {
      if (this.keyboardRequest !== request) return
      this.keyboardRequest = undefined
      this.events.keyboardUnavailable?.()
    })
  }

  private releaseKeyboardLock() {
    const host = this.host?.window
    if (host && host !== window && this.events.onMenuKey) host.removeEventListener('keydown', this.events.onMenuKey, true)
    if (!this.keyboardRequest) return
    this.keyboardRequest = undefined
    this.host?.keyboard?.unlock?.()
  }

  private clear() {
    this.waiting = false
    window.clearTimeout(this.timeout)
  }

  private failure() {
    if (!this.waiting) return
    this.clear()
    this.events.unavailable()
  }
}
