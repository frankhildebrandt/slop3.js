import { CubeCamera, CubeRenderTarget, HalfFloatType, LinearMipmapLinearFilter, LinearSRGBColorSpace, Mesh, Scene, UnsignedByteType } from 'three/webgpu'
import type { BufferGeometry, Camera, CubeTexture, Material, Node, WebGPURenderer } from 'three/webgpu'
import { cameraPosition, cubeTexture, float, positionWorld, renderGroup, uniform } from 'three/tsl'

export interface SkyProbeOptions {
  /** Disable HDR on WebGL 2 contexts without floating-point color attachments. */
  hdr?: boolean
  size?: number
  interval?: number
  near?: number
  far?: number
}

/** Capture an inward-facing sky mesh into a reusable cube (HDR by default). The caller owns the geometry and material. */
export class SkyProbe {
  private readonly target
  private readonly camera
  private readonly scene = new Scene()
  private readonly weight = uniform(0).setGroup(renderGroup)
  private readonly interval
  private readonly levels
  private sky?: Mesh
  private updated = -Infinity
  private active = true

  constructor(private readonly geometry: BufferGeometry, {
    hdr = true, size = 32, interval = .5, near = 1, far = 400,
  }: SkyProbeOptions = {}) {
    if (!Number.isSafeInteger(size) || size < 1 || !Number.isFinite(interval) || interval < 0 ||
      !(near > 0 && far > near && Number.isFinite(far))) {
      throw new RangeError('Expected a positive cube size, nonnegative capture interval and 0 < near < far.')
    }
    this.interval = interval
    this.levels = Math.max(0, Math.floor(Math.log2(size)) - 2)
    this.target = new CubeRenderTarget(size, {
      type: hdr ? HalfFloatType : UnsignedByteType, colorSpace: LinearSRGBColorSpace, generateMipmaps: true, minFilter: LinearMipmapLinearFilter,
    })
    this.camera = new CubeCamera(near, far, this.target)
  }

  get enabled() { return this.active }
  set enabled(value: boolean) {
    this.active = value
    if (!value) {
      this.updated = -Infinity
      this.weight.value = 0
    }
  }

  get texture() { return this.weight.value ? this.target.texture as CubeTexture : undefined }

  /** Refresh all faces in one call. Supply time in seconds. */
  update(renderer: WebGPURenderer, material: Material, view: Camera, seconds: number) {
    if (!this.active || (this.sky?.material === material && Math.abs(seconds - this.updated) < this.interval)) return false
    if (!this.sky) {
      this.sky = new Mesh(this.geometry, material)
      this.scene.add(this.sky)
    }
    this.sky.material = material
    view.getWorldPosition(this.camera.position)
    this.sky.position.copy(this.camera.position)
    this.capture(renderer)
    this.weight.value = 1
    this.updated = seconds
    return true
  }

  /** CubeCamera restores the old target on success. Roll back the same state if a face fails. */
  private capture(renderer: WebGPURenderer) {
    const previous = renderer.getRenderTarget()
    const face = renderer.getActiveCubeFace()
    const mip = renderer.getActiveMipmapLevel()
    const xr = renderer.xr.enabled
    const mipmaps = this.target.texture.generateMipmaps
    try {
      this.camera.update(renderer, this.scene)
    } catch (error) {
      this.weight.value = 0
      this.updated = -Infinity
      this.target.texture.generateMipmaps = mipmaps
      renderer.xr.enabled = xr
      renderer.setRenderTarget(previous, face, mip)
      throw error
    }
  }

  /** Build a TSL reflection with roughness-dependent mip levels and a grazing-angle highlight. */
  reflection(normal: Node<'vec3'>, roughness: Node<'float'>) {
    const eye = cameraPosition.sub(positionWorld).normalize()
    const reflected = eye.negate().reflect(normal)
    const sky = cubeTexture(this.target.texture as CubeTexture, reflected, roughness.mul(this.levels).add(1))
    const fresnel = eye.dot(normal).clamp().oneMinus().pow(5).mul(.85).add(.04)
    return sky.rgb.mul(this.weight).mul(fresnel).mul(float(1).sub(roughness.mul(.85)))
  }

  dispose() {
    this.enabled = false
    this.target.dispose()
  }
}
