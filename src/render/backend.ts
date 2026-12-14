export type RenderMode = 'performance' | 'fallback'
export type RenderApi = 'webgpu' | 'webgl2'

export interface Renderers {
  webgpu(signal: AbortSignal, fallback: (reason?: unknown) => Promise<void>): void | Promise<void>
  webgl2(signal: AbortSignal, reason?: unknown): void | Promise<void>
}

/** Own one graphics session. Each mount registers its resources on the supplied signal. */
export class RendererSwitch {
  private current?: AbortController
  private running?: RenderApi

  constructor(private readonly renderers: Renderers) {}

  get active() { return this.running }

  /** Performance prefers WebGPU at the caller's full resolution. Fallback goes straight to WebGL 2. */
  select(mode: RenderMode) {
    return this.start(mode === 'performance' ? 'webgpu' : 'webgl2')
  }

  private async start(api: RenderApi, reason?: unknown): Promise<void> {
    this.dispose()
    const session = new AbortController()
    this.current = session
    const { signal } = session
    let transition: Promise<void> | undefined
    const fallback = (error?: unknown) => {
      if (signal.aborted) return Promise.resolve()
      transition = this.start('webgl2', error)
      return transition
    }
    try {
      if (api === 'webgpu') await this.renderers.webgpu(signal, fallback)
      else await this.renderers.webgl2(signal, reason)
      if (signal.aborted) return transition
      this.running = api
    } catch (error) {
      if (signal.aborted) return transition
      if (api === 'webgpu') return fallback(error)
      this.dispose()
      throw error
    }
  }

  dispose() {
    this.running = undefined
    const current = this.current
    this.current = undefined
    current?.abort()
  }
}
