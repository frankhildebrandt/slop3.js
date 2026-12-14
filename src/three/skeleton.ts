import { Bone, Skeleton, Vector3, type SkinnedMesh } from 'three'
import type { Point3 } from '../frustum.js'

/** A missing parent attaches the joint directly to the mesh. Parents precede children. */
export interface Joint {
  name: string
  center: Point3
  parent?: number
}

/** Bind a new mesh using absolute centers in mesh space. Dispose its skeleton when retiring it. */
export function bindSkeleton(mesh: SkinnedMesh, joints: readonly Joint[]) {
  if (mesh.skeleton) throw new Error('Expected an unbound mesh.')
  if (!joints.length || joints.some(({ parent }, i) =>
    parent !== undefined && (!Number.isInteger(parent) || parent < 0 || parent >= i))) {
    throw new RangeError('Expected at least one joint and each parent before its children.')
  }
  const bones: Bone[] = [], origin = new Vector3()
  for (const { name, center, parent } of joints) {
    const bone = new Bone()
    bone.name = name
    bone.position.set(...center)
    if (parent === undefined) mesh.add(bone)
    else {
      bone.position.sub(origin.set(...joints[parent].center))
      bones[parent].add(bone)
    }
    bones.push(bone)
  }
  mesh.bind(new Skeleton(bones))
  return bones
}

/** Replace an exclusively owned skeleton on pool reuse to invalidate the renderer's per-frame palette. */
export function refreshSkeleton(mesh: SkinnedMesh) {
  const previous = mesh.skeleton
  mesh.skeleton = previous.clone()
  previous.dispose()
}
