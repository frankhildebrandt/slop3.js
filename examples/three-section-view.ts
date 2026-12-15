import { SectionView } from 'slop3.js/three/section-view'
import { Group, Mesh } from 'three'

export function activeLayers(count: number) {
  const root = new Group(), column = new Group()
  root.add(column)
  const sections = new SectionView<number>({ create: () => new Mesh() })
  sections.setNative({ remove() {} })
  for (let i = 0; i < count; i++) {
    const layer = new Group()
    column.add(layer)
    sections.register(layer, i)
  }
  sections.refresh(root)
  const indices = sections.visible.slice()
  sections.dispose()
  return indices
}
