import { canvasSprite, disposeLabel, wrapText } from 'slop3.js/three/canvas-sprite'

export function caption(ctx: CanvasRenderingContext2D, width: number, scale: number) {
  ctx.font = 'bold 22px system-ui'
  const lines = wrapText(ctx, 'Look to the stars', width)
  ctx.fillStyle = '#d7ffec'
  lines.forEach((line, i) => ctx.fillText(line, 9, 25 + i * 25))
  const sprite = canvasSprite(ctx.canvas, scale, false)
  return { sprite, dispose: () => disposeLabel(sprite) }
}
