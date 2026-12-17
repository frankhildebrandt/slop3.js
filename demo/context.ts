import type { RenderApi } from 'slop3.js/render/backend'

export interface Slider {
  (): number
  set(value: number): void
}

export interface DemoContext {
  backend?: RenderApi
  fail(reason: unknown): void
  canvas: HTMLCanvasElement
  controls: HTMLElement
  setExample(code: string): void
  signal: AbortSignal
  slider(label: string, min: number, max: number, initial: number, step?: number): Slider
  toggle(label: string, initial: boolean): () => boolean
  stats(values: Record<string, string | number>): void
  onDispose(callback: () => void): void
  /** Wake a paused preview after asynchronous work. */
  request(): void
  /** Time is in seconds and survives renderer changes. On-demand views redraw only on interaction and resize. */
  frame(callback: (dt: number, elapsed: number) => void, mode?: 'on-demand'): void
}

export type Demo = (context: DemoContext) => void | Promise<void>
