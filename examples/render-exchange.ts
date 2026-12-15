import { Exchange } from 'slop3.js/render/exchange'

export function swap(frames: number) {
  const queue = new Exchange<number>()
  let front = new Uint8Array(16)
  const first = front
  const swaps = []
  for (let i = 1; i <= frames; i++) {
    const { id, pixels } = queue.begin(front, i)
    pixels.fill(i)
    const frame = queue.finish(id, pixels, front)
    if (frame !== undefined) front = pixels
    swaps.push({ frame, left: front === first })
  }
  return swaps
}
