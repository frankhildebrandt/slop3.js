import { Matrix4, type Camera, type PerspectiveCamera } from 'three'

/** Radical inverse for one dimension of a Halton sequence. Index zero gives zero. */
export function halton(index: number, base: number) {
  if (!Number.isSafeInteger(index) || index < 0 || !Number.isSafeInteger(base) || base < 2) {
    throw new RangeError('Expected a nonnegative Halton index and an integer base of at least two.')
  }
  let result = 0
  let fraction = 1 / base
  for (let rest = index; rest > 0; rest = Math.floor(rest / base), fraction /= base) result += fraction * (rest % base)
  return result
}

/** Offset an unjittered perspective projection by less than half a pixel. Restore it with camera.updateProjectionMatrix(). */
export function jitterProjection(camera: PerspectiveCamera, width: number, height: number, frame: number, samples = 8) {
  if (!Number.isSafeInteger(width) || width <= 0 || !Number.isSafeInteger(height) || height <= 0 ||
    !Number.isSafeInteger(frame) || frame < 0 || !Number.isSafeInteger(samples) || samples < 1) {
    throw new RangeError('Expected positive pixel dimensions, a zero-based frame number and a positive sample count.')
  }
  const i = frame % samples + 1
  const { elements } = camera.projectionMatrix
  elements[8] += (halton(i, 2) - .5) * 2 / width
  elements[9] += (halton(i, 3) - .5) * 2 / height
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
}

/** Keep one history per view. The previous matrix keeps its identity so it can be bound as a uniform. */
export class CameraHistory {
  readonly previousViewProjection = new Matrix4()
  private readonly current = new Matrix4()
  private ready = false

  /** Record the updated camera once per frame. Optionally map current clip coordinates to previous clip coordinates.
   * Ignore both outputs if this returns false, on the first frame or immediately after reset().
   */
  update(camera: Camera, reprojection?: Matrix4): boolean {
    const valid = this.ready
    this.previousViewProjection.copy(this.current)
    if (reprojection) reprojection.copy(this.current).multiply(camera.matrixWorld).multiply(camera.projectionMatrixInverse)
    this.current.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    this.ready = true
    return valid
  }

  /** Discard the old view after a resize, camera cut or change of depth convention. */
  reset() { this.ready = false }
}
