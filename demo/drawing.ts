export type Point = readonly [number, number]

/** Center a logical drawing area in the canvas and keep its aspect ratio. */
export function drawing(canvas: HTMLCanvasElement, width: number, height: number) {
  const ctx = canvas.getContext('2d')!
  const scale = Math.min(canvas.width / width, canvas.height / height)
  ctx.reset()
  ctx.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height / 2)
  ctx.lineJoin = 'round'
  return ctx
}

export function path(ctx: CanvasRenderingContext2D, points: Point[]) {
  ctx.beginPath()
  for (const [x, y] of points) ctx.lineTo(x, y)
}
