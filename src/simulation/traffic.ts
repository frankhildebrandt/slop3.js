const SAMPLE_MS = 1000
const PING_TIMEOUT = 6000

/** Count WebSocket text payload bytes without allocating an encoded copy. */
export function utf8Length(text: string) {
  let bytes = text.length
  for (let index = 0; index < text.length; index++) {
    const code = text.charCodeAt(index)
    if (code < 0x80) continue
    bytes += code < 0x800 ? 1 : 2
    if (code >= 0xd800 && code <= 0xdbff) {
      const next = text.charCodeAt(index + 1)
      if (next >= 0xdc00 && next <= 0xdfff) index++
    }
  }
  return bytes
}

/** Measure text traffic and pair one outstanding ping with its matching response. */
export class NetworkStats {
  private readonly started = performance.now()
  private readonly total = { sent: 0, received: 0 }
  private previous = { ...this.total, at: this.started }
  private rate = { sent: 0, received: 0 }
  private latency?: { ms: number; at: number }
  private attempt?: { id: number; at: number }
  private sequence = 0

  record(direction: 'sent' | 'received', text: string) { this.total[direction] += utf8Length(text) }

  probe(now = performance.now()) {
    if (this.attempt && now - this.attempt.at < PING_TIMEOUT) return
    this.attempt = { id: ++this.sequence, at: now }
    return this.attempt.id
  }

  pong(id: number, now = performance.now()) {
    if (this.attempt?.id !== id) return
    this.latency = { ms: now - this.attempt.at, at: now }
    this.attempt = undefined
  }

  sample(now = performance.now()) {
    const elapsed = now - this.previous.at
    if (elapsed >= SAMPLE_MS) {
      this.rate = { sent: (this.total.sent - this.previous.sent) * 1000 / elapsed,
        received: (this.total.received - this.previous.received) * 1000 / elapsed }
      this.previous = { ...this.total, at: now }
    }
    const latencyMs = this.latency && now - this.latency.at < PING_TIMEOUT ? this.latency.ms : undefined
    return { latencyMs, rate: { ...this.rate }, total: { ...this.total } }
  }
}
