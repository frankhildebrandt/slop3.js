import { Matrix4, PerspectiveCamera, Vector3, Vector4, WebGPUCoordinateSystem, type Plane } from 'three'

/** A reusable mirror camera for a world-space plane with a unit normal facing the visible half-space. */
export class PlanarReflection {
  readonly camera = new PerspectiveCamera()
  private readonly direction = new Vector3()
  private readonly transpose = new Matrix4()
  private readonly clip = new Vector4()
  private readonly corner = new Vector4()

  constructor(readonly plane: Plane) {}

  /** Reflect the world pose, including roll. Keep the mirror's own layer mask and leave the source lens unchanged. */
  update(source: PerspectiveCamera): PerspectiveCamera {
    const { camera, plane } = this
    const direction = source.getWorldDirection(this.direction).reflect(plane.normal)
    copyLens(source, camera)
    camera.position.setFromMatrixPosition(source.matrixWorld)
    camera.position.addScaledVector(plane.normal, -2 * plane.distanceToPoint(camera.position))
    camera.up.setFromMatrixColumn(source.matrixWorld, 1).normalize().reflect(plane.normal)
    camera.lookAt(direction.add(camera.position))
    camera.updateMatrixWorld()
    return camera
  }

  /**
   * Replace the near plane of the mirror's forward-depth WebGPU projection. Positive bias keeps a thin
   * strip behind the plane. Skip the pass if the mirror eye is on the kept side or the far corners are outside.
   */
  clipWebGPU(bias = 0) {
    const { camera, plane } = this
    camera.coordinateSystem = WebGPUCoordinateSystem
    camera.updateProjectionMatrix()
    const { x, y, z } = plane.normal
    const clip = this.clip.set(x, y, z, plane.constant).applyMatrix4(this.transpose.copy(camera.matrixWorld).transpose())
    clip.w += bias
    if (clip.w >= 0) return false
    const corner = this.corner.set(Math.sign(clip.x), Math.sign(clip.y), 1, 1).applyMatrix4(camera.projectionMatrixInverse)
    const distance = clip.dot(corner)
    if (distance <= 0) return false
    clip.divideScalar(distance)
    const projection = camera.projectionMatrix.elements
    projection[2] = clip.x
    projection[6] = clip.y
    projection[10] = clip.z
    projection[14] = clip.w
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    return true
  }
}

/** Keep a camera's application data, hierarchy and transform flags out of the mirror pass. */
function copyLens(source: PerspectiveCamera, target: PerspectiveCamera) {
  target.fov = source.fov
  target.aspect = source.aspect
  target.near = source.near
  target.far = source.far
  target.zoom = source.zoom
  target.focus = source.focus
  target.filmGauge = source.filmGauge
  target.filmOffset = source.filmOffset
  target.view = source.view ? { ...source.view } : null
  target.coordinateSystem = source.coordinateSystem
  target.projectionMatrix.copy(source.projectionMatrix)
  target.projectionMatrixInverse.copy(source.projectionMatrixInverse)
}
