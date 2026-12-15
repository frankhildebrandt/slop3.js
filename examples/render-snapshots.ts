import { SnapshotReceiver, SnapshotSender } from 'slop3.js/render/snapshots'

export function stream(size: number, step: number) {
  const sender = new SnapshotSender(size, 1024)
  const receiver = new SnapshotReceiver<Uint8Array>()
  return [0, step, 0].map(start => {
    const keys = Array.from({ length: 8 }, (_, i) => start + i)
    const packet = sender.prepare(keys, key => new Uint8Array([key]), a => [a.buffer])
    const rows = receiver.resolve(structuredClone(packet, { transfer: packet.buffers }))
    return { keys: rows.map(row => row![0]), sent: packet.snapshots.map(item => !!item?.value) }
  })
}
