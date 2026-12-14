type Stroke = readonly (readonly [number, number])[]

export function strokeStage(progress: number, count: number) {
  return progress > 0 ? Math.min(count, Math.ceil(progress * count)) : 0
}

/** Pack the earliest reveal stage, right-hand edge and opacity into R, G and A. */
export function strokeMask(size: number, strokes: readonly Stroke[]) {
  if (!Number.isSafeInteger(size) || size < 1 || strokes.length > 255) {
    throw new RangeError('Expected a positive integer size and at most 255 strokes.')
  }
  const pixels = new Uint8Array(size * size * 4)
  function put(x: number, y: number, stage: number, edge: boolean) {
    if (x >= size) return
    const i = (x + y * size) * 4
    if (pixels[i] && (edge || !pixels[i + 1])) return
    pixels[i] = Math.min(pixels[i] || stage, stage)
    pixels[i + 1] = edge ? 255 : 0
    pixels[i + 3] = 255
  }
  for (const [stage, stroke] of strokes.entries()) {
    if (stroke.length < 2 || stroke.some(p => p.some(n => !Number.isInteger(n) || n < 0 || n >= size))) {
      throw new RangeError('Each stroke needs at least two integer points inside the image.')
    }
    for (let i = 1; i < stroke.length; i++) {
      const [fromX, fromY] = stroke[i - 1]
      const [toX, toY] = stroke[i]
      const steps = Math.max(1, Math.abs(toX - fromX), Math.abs(toY - fromY))
      for (let j = 0; j <= steps; j++) {
        const x = Math.round(fromX + (toX - fromX) * j / steps)
        const y = Math.round(fromY + (toY - fromY) * j / steps)
        put(x, y, stage + 1, false)
        put(x + 1, y, stage + 1, true)
      }
    }
  }
  return pixels
}
