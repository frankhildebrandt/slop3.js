import { TileOrder } from 'slop3.js/render/tile-order'
import { Publication } from 'slop3.js/render/publication'
import { SnapshotSender, SnapshotReceiver } from 'slop3.js/render/snapshots'
import { BudgetCache } from 'slop3.js/render/cache'
import { span, cols, rows, panel } from './enamel.js'

/** Stream overlapping strips. The adjacent samples determine which glazed edges pick up a gold rim. */
export function mosaic() {
  const panels = cols * rows
  const keys = Array.from({ length: panels }, (_, revision) => ({ revision }))
  const ordered = new TileOrder().arrange(keys, { x: -cols/2, z: -rows/2, width: cols }, 4, 1)
  const cache = new BudgetCache<number, Float32Array>(96, 96 * span ** 2 * 16)
  const sender = new SnapshotSender(64, 65536)
  const receiver = new SnapshotReceiver<Float32Array>()
  const instances: number[] = []
  const queue = new Publication<typeof keys[number], number[]>((_, batch) => instances.push(...batch))
  let transfers = 0
  const load = (key: number) => {
    let strip = cache.get(key)
    if (!strip) {
      strip = panel(key)
      cache.set(key, strip, strip.byteLength)
    }
    return strip.slice()
  }
  for (let i = 0; i < panels; i += 2) {
    const pair = ordered.slice(i, i + 2)
    queue.join(pair)
    for (const job of pair) {
      const key = job.revision
      const cx = key % cols, cz = Math.floor(key / cols)
      const packet = sender.prepare([cx ? key-1 : key, key, cx < cols-1 ? key+1 : key], load, a => [a.buffer])
      transfers += packet.buffers.length
      const [west, strip, east] = receiver.resolve(structuredClone(packet, { transfer: packet.buffers }))
      const batch: number[] = []
      for (let z = 0; z < span; z++) for (let x = 0; x < span; x++) {
        const j = (x + span * z) * 4
        const prev = x ? strip![j-1] : west![j+span*4-1]
        const next = x < span-1 ? strip![j+7] : east![j-span*4+7]
        const u = (cx * span + x + .5 - span * cols / 2) / (rows * span)
        const v = (cz * span + z + .5) / (rows * span) - .5
        batch.push(u, v, i / panels, Math.abs(next - prev), strip![j], strip![j+1], strip![j+2], strip![j+3])
      }
      queue.accept(job, key, batch)
    }
  }
  return { instances, panels, transfers }
}
