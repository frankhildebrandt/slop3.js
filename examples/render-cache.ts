import { BudgetCache } from 'slop3.js/render/cache'

export function retained(capacity: number, bytes: number) {
  const cache = new BudgetCache<number, Uint8Array>(capacity, bytes)
  for (let i = 0; i < 24; i++) {
    const tile = new Uint8Array(1 + i % 6)
    cache.set(i, tile, tile.byteLength)
    cache.get(0)
  }
  return cache
}
