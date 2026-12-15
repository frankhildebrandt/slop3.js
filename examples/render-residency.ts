import { Residency, applyResidency } from 'slop3.js/render/residency'

export function workerTiles(shift: number, edit: number) {
  const sender = new Residency<number>()
  const worker = new Map<number, number>()
  function publish(first: number, changed: number) {
    const tiles = Array.from({ length: 8 }, (_, i) => ({
      key: i + first, revision: Number(i + first === changed),
    }))
    const packet = sender.prepare(tiles, t => t.key, t => t.revision)
    applyResidency(worker, packet.keep, packet.entries)
    return packet.entries
  }
  publish(0, -1)
  const sent = publish(shift, edit)
  return { worker, sent }
}
