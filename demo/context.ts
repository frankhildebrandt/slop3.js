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
  /** Draw until the view is disposed. The frame delta is in seconds. */
  frame(callback: (dt: number) => void): void
}

export type Demo = (context: DemoContext) => void | Promise<void>
