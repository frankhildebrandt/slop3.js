import { bindSkeleton, refreshSkeleton } from 'slop3.js/three/skeleton'
import type { SkinnedMesh } from 'three'

export function rig(mesh: SkinnedMesh) {
  const bones = bindSkeleton(mesh, [
    { name: 'base', center: [0, -1, 0] },
    { name: 'hinge', center: [0, 0, 0], parent: 0 },
    { name: 'tip', center: [0, 1, 0], parent: 1 },
  ])
  return {
    bones,
    reuse: () => refreshSkeleton(mesh),
    dispose: () => mesh.skeleton.dispose(),
  }
}
