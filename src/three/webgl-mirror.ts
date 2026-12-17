import { Matrix4, Vector3, WebGLRenderTarget } from 'three'
import type { Object3D, PerspectiveCamera, Plane, Scene, WebGLRenderer } from 'three'
import { CaptureSchedule, type CaptureTiming } from './capture.js'
import { PlanarReflection } from './planar-reflection.js'

const BIAS = new Matrix4().set(
  .5, 0, 0, .5,
  0, .5, 0, .5,
  0, 0, 1, 0,
  0, 0, 0, 1,
)

/** Schedule clipped planar renders and project world points into a WebGL reflection texture. */
export class WebGLMirror {
  private readonly reflection
  private readonly schedule
  private readonly clip
  private readonly skyPosition = new Vector3()
  private target?: WebGLRenderTarget
  readonly matrix = new Matrix4()
  readonly drawn = { calls: 0, triangles: 0 }

  constructor(plane: Plane, timing: CaptureTiming, clipBias = .01) {
    this.reflection = new PlanarReflection(plane.clone())
    this.schedule = new CaptureSchedule(timing)
    this.clip = [plane.clone()]
    this.clip[0].constant += clipBias
  }

  get camera() { return this.reflection.camera }

  invalidate() { this.schedule.reset() }

  dispose() {
    this.target?.dispose()
    this.target = undefined
    this.invalidate()
  }

  setSize(width: number, height: number) {
    if (!Number.isSafeInteger(width) || !Number.isSafeInteger(height) || width < 1 || height < 1) {
      throw new RangeError('Expected positive integer mirror dimensions.')
    }
    if (this.target?.width === width && this.target.height === height) return
    if (this.target) this.target.setSize(width, height)
    else this.target = new WebGLRenderTarget(width, height)
    this.invalidate()
  }

  /** Compile against the current mirror target, clip plane and mirror camera layers. */
  warm(renderer: WebGLRenderer, scene: Scene): Promise<unknown> {
    if (!this.target) return Promise.resolve()
    const previousTarget = renderer.getRenderTarget()
    const previousClipping = renderer.clippingPlanes
    try {
      renderer.clippingPlanes = this.clip
      renderer.setRenderTarget(this.target)
      return renderer.compileAsync(scene, this.reflection.camera)
    } finally {
      renderer.setRenderTarget(previousTarget)
      renderer.clippingPlanes = previousClipping
    }
  }

  /** Reuse the last captured image when the pass can wait. */
  capture(renderer: WebGLRenderer, scene: Scene, camera: PerspectiveCamera, sky: Object3D, now: number, canRefresh: boolean) {
    const target = this.target
    if (!target) return null
    if (!this.schedule.due(camera, now, canRefresh)) {
      return { texture: target.texture, refreshed: false }
    }

    const mirror = this.reflection.update(camera)
    this.skyPosition.copy(sky.position)

    const previousTarget = renderer.getRenderTarget()
    const previousClipping = renderer.clippingPlanes
    try {
      sky.position.copy(mirror.position)
      renderer.clippingPlanes = this.clip
      renderer.setRenderTarget(target)
      const start = performance.now()
      renderer.render(scene, mirror)
      this.matrix.copy(BIAS).multiply(mirror.projectionMatrix).multiply(mirror.matrixWorldInverse)
      this.schedule.record(camera, now, performance.now() - start)
      this.drawn.calls = renderer.info.render.calls
      this.drawn.triangles = renderer.info.render.triangles
    } finally {
      renderer.setRenderTarget(previousTarget)
      renderer.clippingPlanes = previousClipping
      sky.position.copy(this.skyPosition)
    }
    return { texture: target.texture, refreshed: true }
  }
}
