import { Frustum, Matrix4 } from 'three'
import type { Box3, BufferGeometry, Camera, Object3D } from 'three'

/** Refine Three's sphere test with cached world-space boxes for meshes with fixed local bounds. */
export class BoxCulling {
  private readonly frustum = new Frustum()
  private readonly projection = new Matrix4()
  private readonly bounds = new WeakMap<Object3D, { local: Box3, matrix: Matrix4, world: Box3 }>()
  private camera?: Camera
  private pass?: number

  /**
   * Update world matrices first. Change the pass number when the same camera moves or its projection changes.
   * Replace a local bounding box instead of mutating it. Objects without bounds remain visible.
   */
  visible(object: Object3D, geometry: Pick<BufferGeometry, 'boundingBox'>, camera: Camera, pass: number) {
    const local = geometry.boundingBox
    if (!local) return true
    if (pass !== this.pass || camera !== this.camera) {
      this.projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
      this.frustum.setFromProjectionMatrix(this.projection, camera.coordinateSystem, camera.reversedDepth)
      this.camera = camera
      this.pass = pass
    }

    const matrix = object.matrixWorld
    let entry = this.bounds.get(object)
    if (!entry) {
      entry = { local, matrix: matrix.clone(), world: local.clone().applyMatrix4(matrix) }
      this.bounds.set(object, entry)
    } else if (entry.local !== local || !entry.matrix.equals(matrix)) {
      entry.local = local
      entry.matrix.copy(matrix)
      entry.world.copy(local).applyMatrix4(matrix)
    }
    return this.frustum.intersectsBox(entry.world)
  }
}
