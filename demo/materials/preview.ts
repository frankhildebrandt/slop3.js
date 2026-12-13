import type { DemoContext } from '../context.js'

interface Tile { image: HTMLCanvasElement; label?: string; accent?: string }
type Layout = (ctx: CanvasRenderingContext2D, width: number, height: number) => void

/** Retain only the finished swatches. Resizing never runs the material recipe again. */
export function preview({ canvas, frame }: DemoContext, controls: (() => number | boolean)[], bake: () => Layout) {
  let recipe = '', viewport = '', draw: Layout | undefined
  frame(() => {
    const next = controls.map(read => read()).join()
    const size = [canvas.width, canvas.height, canvas.clientWidth].join()
    if (draw && next === recipe && size === viewport) return
    if (!draw || recipe !== next) draw = bake()
    recipe = next
    viewport = size
    const ctx = canvas.getContext('2d')!
    const scale = canvas.width / (canvas.clientWidth || canvas.width)
    const width = canvas.width / scale, height = canvas.height / scale
    ctx.reset()
    ctx.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height / 2 + 4 * scale)
    ctx.textAlign = 'center'
    ctx.font = '600 13px system-ui'
    ctx.imageSmoothingQuality = 'high'
    draw(ctx, Math.max(1, width - 32), Math.max(1, height - 120))
  })
}

export function image(rgba: Uint8ClampedArray<ArrayBuffer>) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = Math.sqrt(rgba.length / 4)
  canvas.getContext('2d')!.putImageData(new ImageData(rgba, canvas.width), 0, 0)
  return canvas
}

function tile(ctx: CanvasRenderingContext2D, { image, label, accent }: Tile, x: number, y: number, side: number) {
  ctx.beginPath()
  ctx.roundRect(x, y, side, side, Math.min(10, side * .12))
  ctx.save()
  ctx.clip()
  ctx.drawImage(image, x, y, side, side)
  ctx.restore()
  ctx.strokeStyle = '#24324a28'
  ctx.stroke()
  if (label) {
    ctx.fillStyle = accent ?? '#344d74'
    ctx.fillText(label, x + side / 2, y + side + 18, side + 6)
  } else if (accent) {
    ctx.strokeStyle = accent
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.roundRect(x - 3, y - 3, side + 6, side + 6, Math.min(13, side * .12 + 3))
    ctx.stroke()
    ctx.lineWidth = 1
  }
}

/** Lay out a chronological contact sheet, or put a large preview next to the supporting maps. */
export function gallery(tiles: Tile[], hero?: HTMLCanvasElement): Layout {
  return (ctx, width, height) => {
    const gap = 12, caption = tiles[0].label ? 22 : 0
    const stacked = width < height * 1.4
    const size = !hero ? 0 : Math.min(stacked ? width : height, (stacked ? height : width) * .53)
    const reserve = hero ? size + 20 : 0
    const w = width - (stacked ? 0 : reserve), h = height - (stacked ? reserve : 0)
    let columns = 1, side = 1
    for (let n = 1; n <= tiles.length; n++) {
      const fit = Math.min((w + gap) / n, (h + gap) / Math.ceil(tiles.length / n) - caption) - gap
      if (fit > side) { side = fit; columns = n }
    }
    const rows = Math.ceil(tiles.length / columns)
    const gridWidth = columns * (side + gap) - gap, gridHeight = rows * (side + gap + caption) - gap
    if (hero) tile(ctx, { image: hero }, -(size + (stacked ? 0 : gridWidth + 20)) / 2,
      -(size + (stacked ? gridHeight + 20 : 0)) / 2, size)
    const left = ((stacked ? 0 : reserve) - gridWidth) / 2, top = ((stacked ? reserve : 0) - gridHeight) / 2
    tiles.forEach((entry, i) => tile(ctx, entry, left + (i % columns) * (side + gap),
      top + Math.floor(i / columns) * (side + gap + caption), side))
  }
}
