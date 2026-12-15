import { Publication } from 'slop3.js/render/publication'

export function assemble(count: number, ready: number, gap: number) {
  if (!Number.isInteger(gap) || gap < 1) throw new RangeError('Expected a positive batch size.')
  const keys = Array.from({ length: count }, () => ({ revision: 1 }))
  const visible: number[] = []
  const queue = new Publication<typeof keys[number], number>((_, i) => visible.push(i))
  for (let i = 0; i < count; i += gap) queue.join(keys.slice(i, i + gap))
  for (let i = 0; i < Math.min(ready, count); i++) queue.accept(keys[i], 1, i)
  return visible
}
