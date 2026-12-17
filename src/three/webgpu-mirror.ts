import { HalfFloatType, LinearSRGBColorSpace, Matrix4, RenderTarget, Vector3 } from 'three/webgpu'
import type { Node, Object3D, PerspectiveCamera, Plane, Scene, WebGPURenderer } from 'three/webgpu'
import { mix, renderGroup, smoothstep, texture, uniform, vec2, vec4 } from 'three/tsl'
import { CaptureSchedule, type CaptureTiming } from './capture.js'
import { PlanarReflection } from './planar-reflection.js'

/** Capture a planar WebGPU reflection into a reusable HDR target. */
export class WebGPUMirror {
  private readonly target = new RenderTarget(1, 1, { type: HalfFloatType, colorSpace: LinearSRGBColorSpace })
  private readonly reflection
  private readonly projection = uniform(new Matrix4()).setGroup(renderGroup)
  private readonly visible = uniform(0).setGroup(renderGroup)
  private readonly schedule
  private readonly skyPosition = new Vector3()
  readonly drawn = { calls: 0, triangles: 0 }

  constructor(plane: Plane, timing: CaptureTiming, private readonly clipBias = .01) {
    this.reflection = new PlanarReflection(plane.clone())
    this.schedule = new CaptureSchedule(timing)
  }

  get camera() { return this.reflection.camera }
  get texture() { return this.target.texture }

  /** Reproject a world position with caller-provided UV distortion and a per-fragment mask. */
  project(background: Node<'vec3'>, surface: Node<'vec3'>, distortion: Node<'vec2'>, mask: Node<'bool'>) {
    const clip = this.projection.mul(vec4(surface, 1)).toVarying()
    const uv = clip.xy.div(clip.w.max(.001)).mul(vec2(.5, -.5)).add(.5).add(distortion)
    const edge = uv.min(uv.oneMinus())
    const weight = smoothstep(0, .075, edge.x.min(edge.y)).mul(this.visible)
    return mix(background, texture(this.target.texture, uv.clamp()).rgb, mask.and(clip.w.greaterThan(0)).select(weight, 0))
  }

  /** Release samplers even after a frame that sampled the target without drawing into it. */
  setSize(w: number, h: number) {
    if (!Number.isSafeInteger(w) || !Number.isSafeInteger(h) || w < 1 || h < 1) {
      throw new RangeError('Expected positive integer mirror dimensions.')
    }
    if (this.target.width === w && this.target.height === h) return
    this.target.setSize(w, h)
    this.target.texture.dispose()
    this.target.texture.needsUpdate = true
    this.invalidate()
  }

  invalidate() {
    this.visible.value = 0
    this.schedule.reset()
  }

  /** Record draw counts and update the projection only after a successful capture. */
  capture(renderer: WebGPURenderer, scene: Scene, camera: PerspectiveCamera, sky: Object3D, now: number,
    canRefresh: boolean, enabled = true) {
    if (!enabled) {
      this.invalidate()
      return false
    }
    if (!this.schedule.due(camera, now, canRefresh)) return false
    const mirror = this.reflection.update(camera)
    if (!this.reflection.clipWebGPU(this.clipBias)) {
      this.invalidate()
      return false
    }
    const previous = renderer.getRenderTarget()
    this.skyPosition.copy(sky.position)
    const { drawCalls, triangles } = renderer.info.render
    try {
      sky.position.copy(mirror.position)
      renderer.setRenderTarget(this.target)
      const start = performance.now()
      renderer.render(scene, mirror)
      this.schedule.record(camera, now, performance.now() - start)
    } finally {
      renderer.setRenderTarget(previous)
      sky.position.copy(this.skyPosition)
    }
    this.drawn.calls = renderer.info.render.drawCalls - drawCalls
    this.drawn.triangles = renderer.info.render.triangles - triangles
    this.projection.value.multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse)
    this.visible.value = 1
    return true
  }

  dispose() {
    this.invalidate()
    this.target.dispose()
    this.target.texture.dispose()
  }
}
