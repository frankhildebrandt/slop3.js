import { DirectionalLight, Frustum, type Box3, type Vector3 } from 'three'
import { ShadowFocus } from './shadow-focus.js'

/** Stabilize an orthographic shadow map around a moving target and track its last captured volume. */
export class ShadowMap {
  readonly sun = new DirectionalLight()
  private readonly shadowFocus
  private radius = 1
  private coverage?: Frustum

  constructor(interval: number, private readonly distance: number) {
    if (!(distance > 0 && Number.isFinite(distance))) throw new RangeError('Expected a positive light distance.')
    this.shadowFocus = new ShadowFocus(interval)
    this.sun.shadow.camera.far = 2 * distance
  }

  configure(enabled: boolean, radius: number, size: number, softness: number) {
    if (!(radius > 0 && Number.isFinite(radius) && Number.isSafeInteger(size) && size > 0 &&
      Number.isFinite(softness) && softness >= 0)) throw new RangeError('Invalid shadow map dimensions or filter.')
    const shadow = this.sun.shadow
    this.sun.castShadow = enabled
    shadow.radius = softness
    if (!enabled || shadow.mapSize.x !== size) this.releaseMap()
    if (!shadow.map) this.shadowFocus.reset()
    this.coverage = undefined
    shadow.mapSize.set(size, size)
    this.radius = radius
    const camera = this.sun.shadow.camera
    camera.left = camera.bottom = -radius
    camera.right = camera.top = radius
    camera.updateProjectionMatrix()
    this.invalidate()
  }

  invalidate() { this.shadowFocus.invalidate() }

  /** Drop the WebGL depth target when changing engines or resizing the map. */
  releaseMap() {
    this.sun.shadow.map?.dispose()
    this.sun.shadow.map = null
    this.coverage = undefined
    this.shadowFocus.reset()
  }

  /** Mark the map stale only if the changed `box` lies inside the volume the last shadow map was drawn from. */
  invalidateWithin(box: Box3) {
    if (!this.coverage || this.coverage.intersectsBox(box)) this.shadowFocus.invalidate()
  }

  /** Return true when the caller should draw a new map. Pass a unit direction toward the sun. */
  aim(center: Vector3, direction: Vector3, now: number, drift: number, turn: number) {
    const focus = this.sun.target.position.copy(center)
    this.shadowFocus.snap(focus, direction, 2 * this.radius / this.sun.shadow.mapSize.x)
    this.sun.position.copy(focus).addScaledVector(direction, this.distance)
    if (!this.sun.castShadow || !this.shadowFocus.refresh(focus, direction, now, drift, turn)) return false
    this.rememberCoverage()
    return true
  }

  /** Store the shadow camera's volume for this redraw so changes outside it can leave the map alone. */
  private rememberCoverage() {
    this.sun.updateMatrixWorld()
    this.sun.target.updateMatrixWorld()
    this.sun.shadow.updateMatrices(this.sun)
    this.coverage = (this.coverage ?? new Frustum()).copy(this.sun.shadow.getFrustum())
  }
}
