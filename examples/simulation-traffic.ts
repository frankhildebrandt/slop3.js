import { NetworkStats, utf8Length } from 'slop3.js/simulation/traffic'

export function packets(count: number, delay: number) {
  const stats = new NetworkStats()
  const now = performance.now()
  const id = stats.probe(now)!
  for (let i = 0; i < count; i++) stats.record('sent', 'ping')
  stats.pong(id, now + delay)
  return { ...stats.sample(now + 1000), bytes: count * utf8Length('ping') }
}
