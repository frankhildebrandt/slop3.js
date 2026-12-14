import type { RenderApi } from 'slop3.js/render/backend'

export interface DemoContext {
  backend?: RenderApi
  fail(reason: unknown): void
  canvas: HTMLCanvasElement
  controls: HTMLElement
  setExample(code: string): void
  signal: AbortSignal
  slider(label: string, min: number, max: number, initial: number, step?: number): () => number
  toggle(label: string, initial: boolean): () => boolean
  stats(values: Record<string, string | number>): void
  onDispose(callback: () => void): void
  /** Wake a paused preview after asynchronous work. */
  request(): void
  /** Delta and elapsed time are in seconds. Elapsed time survives a change of renderer. */
  frame(callback: (dt: number, elapsed: number) => void): void
}

export type Demo = (context: DemoContext) => void | Promise<void>
