import { CubeCamera, HalfFloatType, LightProbe, Mesh, Scene, WebGLCubeRenderTarget } from 'three'
import type { Vector3, WebGLRenderer } from 'three'
import { projectCubeFaces } from './sky-harmonics.js'

export interface DiffuseSkyOptions {
  size?: number
  interval?: number
  near?: number
  far?: number
  intensity?: number
}

interface SkyCapture {
  cube: WebGLCubeRenderTarget
  camera: CubeCamera
  faces: Uint16Array[]
}

/** Project a live sky mesh into a light probe. The caller owns the source material and geometry. */
export class DiffuseSky {
  readonly probe = new LightProbe()
  private readonly skyScene = new Scene()
  private readonly sky: Mesh
  private readonly capture: SkyCapture
  private readonly interval: number
  private updated = -Infinity
  private measured = false
  private reading = false
  private disposed = false

  constructor(sky: Mesh, { size = 16, interval = .5, near = 1, far = 400, intensity = 1 }: DiffuseSkyOptions = {}) {
    if (!Number.isSafeInteger(size) || size < 1 || !Number.isFinite(interval) || interval < 0 ||
      !(near > 0 && far > near && Number.isFinite(far)) || !Number.isFinite(intensity)) {
      throw new RangeError('Expected positive sky dimensions, ordered clip distances and a non-negative interval.')
    }
    this.interval = interval
    this.sky = new Mesh(sky.geometry, sky.material)
    this.skyScene.add(this.sky)
    this.probe.intensity = intensity
    this.probe.visible = false
    const cube = new WebGLCubeRenderTarget(size, { type: HalfFloatType })
    const faces = Array.from({ length: 6 }, () => new Uint16Array(size * size * 4))
    this.capture = { cube, camera: new CubeCamera(near, far, cube), faces }
  }

  /** Enable probe.visible alongside the corresponding ambient adjustment at a frame boundary. */
  get ready() { return this.measured && !this.disposed }

  /** Read the first sky synchronously. A later update starts at most one asynchronous read at a time. */
  update(gl: WebGLRenderer, position: Vector3, time: number) {
    const { capture } = this
    if (this.disposed || this.reading || Math.abs(time - this.updated) < this.interval) return
    this.updated = time
    this.sky.position.copy(position)
    this.sky.updateMatrixWorld()
    capture.camera.position.copy(position)
    capture.camera.update(gl, this.skyScene)
    if (this.measured) {
      void this.readAsync(gl)
      return
    }
    const size = capture.cube.width
    capture.faces.forEach((pixels, face) => gl.readRenderTargetPixels(capture.cube, 0, 0, size, size, pixels, face))
    this.project()
  }

  /** Discard in-flight results and detach the owned probe. */
  dispose() {
    this.disposed = true
    this.probe.visible = false
    this.probe.removeFromParent()
    this.capture.cube.dispose()
  }

  private async readAsync(gl: WebGLRenderer) {
    const { cube, faces } = this.capture
    this.reading = true
    try {
      for (const [face, pixels] of faces.entries()) {
        await gl.readRenderTargetPixelsAsync(cube, 0, 0, cube.width, cube.width, pixels, face)
        if (this.disposed) return
      }
      this.project()
    } catch {
      this.updated = -Infinity
    } finally {
      this.reading = false
    }
  }

  private project() {
    projectCubeFaces(this.capture.faces, this.capture.cube.width, this.probe.sh)
    this.measured = true
  }
}
