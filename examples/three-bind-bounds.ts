import { BindBounds } from 'slop3.js/three/bind-bounds'
import type { SkinnedMesh } from 'three'

export function measure(mesh: SkinnedMesh, joint: string, y = 0) {
  const bind = new BindBounds(mesh)
  return bind.bounds([joint], y - .4, y + .4)
}
