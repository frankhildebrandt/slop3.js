import { SculptBatch } from 'slop3.js/three/sculpt-batch'
import type { Material } from 'three'

/** One mesh with two material groups. Keep the end rings on the glass as its height changes. */
export function lantern(body: Material, trim: Material, height: number) {
  const batch = new SculptBatch(['body', 'trim'], key => key === 'body' ? body : trim, 'body')
  const bronze = 0x613224, gold = 0xf1ad52
  batch.box(0, 0, 0, .7, height, .7, 0xffc267)
  for (const end of [-1, 1]) {
    const y = end * height / 2
    batch.box(0, y, 0, .89, .089, .89, bronze, 'trim')
    batch.box(0, y + end * .054, 0, .94, .03, .94, gold, 'trim')
    batch.box(0, y + end * .1, 0, .73, .069, .73, bronze, 'trim')
    batch.box(0, y + end * .15, 0, .57, .035, .57, gold, 'trim')
    for (const side of [-1, 1]) {
      batch.box(.35 * end, 0, .35 * side, .081, height + .075, .081, bronze, 'trim')
      batch.box(.35 * end, 0, .35 * side, .095, .07, .095, gold, 'trim')
      batch.box(.18 * end, 0, .354 * side, .018, height, .025, bronze, 'trim')
      batch.box(.354 * side, 0, .18 * end, .025, height, .018, bronze, 'trim')
    }
    batch.box(0, y * .67, 0, .73, .021, .73, bronze, 'trim')
    batch.pixel(0, 0, end * .353, .295, height * .59, 0xfff5aa, end)
  }
  batch.box(0, height / 2 + .204, 0, .28, .116, .28, bronze, 'trim')
  batch.box(0, height / 2 + .31, 0, .115, .12, .115, gold, 'trim')
  return batch.mesh()
}
