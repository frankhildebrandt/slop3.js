import { SculptBatch } from 'slop3.js/three/sculpt-batch'
import type { Material } from 'three'

export function lantern(body: Material, trim: Material, height: number) {
  const batch = new SculptBatch(['body', 'trim'], key => key === 'body' ? body : trim, 'body')
  batch.box(0, 0, 0, .7, height, .7, 0xffc267)
  for (const end of [-1, 1]) {
    batch.box(0, end * height / 2, 0, .92, .13, .92, 0xb67840, 'trim')
  }
  batch.pixel(0, 0, .353, .25, height * .6, 0xfff5aa)
  return batch.mesh()
}
