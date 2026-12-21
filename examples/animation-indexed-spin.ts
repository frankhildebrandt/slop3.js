import { IndexedSpin } from 'slop3.js/animation/indexed-spin'

/** Three eight-position dials catch the same number in sequence and restart together. */
export function dials(slot = 3) {
  return [0, 1, 2].map(i => new IndexedSpin(8, Math.PI / 2, [
    { start: .25, stop: 1.4 + i * .3, slot, resume: [2.8, 3.8] },
  ], { phase: i * Math.PI / 2 }))
}
