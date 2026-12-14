import {
  DepthTexture, DoubleSide, LessEqualCompare, LinearFilter, MeshBasicNodeMaterial, RedFormat,
  RenderTarget, Texture, WebGPUCoordinateSystem,
} from 'three/webgpu'
import type { DirectionalLight, Material, Scene, WebGPURenderer } from 'three/webgpu'
import { float, mix, normalWorldGeometry, positionWorld, renderGroup, texture, uniform, vec2, vec4 } from 'three/tsl'

type ShadowRenderer = Pick<WebGPURenderer, 'getRenderTarget' | 'setRenderTarget' | 'getActiveCubeFace' | 'getActiveMipmapLevel'
  | 'getRenderObjectFunction' | 'setRenderObjectFunction' | 'renderObject' | 'render'> & Partial<Pick<WebGPURenderer, 'coordinateSystem'>>

/** Read per-pass values from the light without an update callback per mesh. */
function renderFloat(read: () => number) {
  return Object.defineProperty(uniform(0).setGroup(renderGroup), 'value', { get: read })
}

/** A separate depth pass and four-tap TSL visibility for one directional light. */
export class DirectionalShadows {
  private readonly shadow
  private ready = false
  readonly depth = new DepthTexture(1, 1)
  private readonly target = new RenderTarget(1, 1, { depthTexture: this.depth, format: RedFormat })
  private readonly strength = uniform(0).setGroup(renderGroup)
  private readonly solid = new MeshBasicNodeMaterial({ lights: false, colorWrite: false, fog: false, side: DoubleSide })
  private readonly cutouts = new Map<Material, MeshBasicNodeMaterial>()
  readonly visibility

  constructor(private readonly light: DirectionalLight,
    private readonly prepare?: (material: MeshBasicNodeMaterial, source: Material) => void) {
    this.shadow = light.shadow.clone()
    this.depth.compareFunction = LessEqualCompare
    this.depth.minFilter = this.depth.magFilter = LinearFilter
    const normalBias = renderFloat(() => light.shadow.normalBias)
    const point = positionWorld.add(normalWorldGeometry.mul(normalBias))
    const projected = uniform(this.shadow.matrix).setGroup(renderGroup).mul(vec4(point, 1)).xyz.toVarying()
    const distance = projected.sub(.5).abs()
    const inside = distance.x.max(distance.y).max(distance.z).lessThanEqual(.5)
    const uv = vec2(projected.x, projected.y.oneMinus())
    const depth = projected.z.add(renderFloat(() => light.shadow.bias))
    const radius = renderFloat(() => light.shadow.radius).mul(.5)
    const step = vec2(radius).div(uniform(light.shadow.mapSize).setGroup(renderGroup))
    const tap = (x: number, y: number) => float(texture(this.depth, uv.add(step.mul(vec2(x, y)))).compare(depth))
    const filtered = tap(-1, -1).add(tap(1, -1)).add(tap(-1, 1)).add(tap(1, 1)).mul(.25)
    this.visibility = inside.and(this.strength.greaterThan(0)).select(mix(1, filtered, this.strength), float(1))
  }

  get camera() { return this.shadow.camera }
  get matrix() { return this.shadow.matrix }
  get enabled() { return this.light.castShadow }
  get map() { return this.ready && this.enabled ? { map: this.depth, matrix: this.matrix } : null }

  /** Share the opaque caster and prepare alpha-tested materials independently. */
  caster(source: Material) {
    if (!source.alphaTest || !('map' in source) || !(source.map instanceof Texture)) return this.solid
    let material = this.cutouts.get(source)
    if (!material) {
      material = new MeshBasicNodeMaterial({ lights: false, colorWrite: false, fog: false, side: DoubleSide,
        map: source.map, alphaTest: source.alphaTest })
      this.prepare?.(material, source)
      this.cutouts.set(source, material)
      source.addEventListener('dispose', this.release)
    }
    return material
  }

  private readonly release = ({ target }: { target: Material }) => {
    target.removeEventListener('dispose', this.release)
    this.cutouts.get(target)?.dispose()
    this.cutouts.delete(target)
  }

  /** Pass false to reuse the previous depth map and projection until the resolution changes. */
  render(renderer: ShadowRenderer, scene: Scene, redraw = true) {
    const { shadow, castShadow } = this.light
    const width = castShadow ? shadow.mapSize.x : 1
    const height = castShadow ? shadow.mapSize.y : 1
    this.strength.value = castShadow ? shadow.intensity : 0
    if (width !== this.target.width || height !== this.target.height) {
      this.target.setSize(width, height)
      this.depth.image.width = width
      this.depth.image.height = height
      this.depth.needsUpdate = true
      redraw = true
    }
    if (!castShadow) this.ready = false
    if (!castShadow || (this.ready && !redraw)) return false
    this.ready = false
    this.camera.copy(shadow.camera, false)
    this.camera.coordinateSystem = renderer.coordinateSystem ?? WebGPUCoordinateSystem
    this.camera.updateProjectionMatrix()
    this.light.updateWorldMatrix(true, false)
    this.light.target.updateWorldMatrix(true, false)
    this.shadow.updateMatrices(this.light)
    const previous = renderer.getRenderTarget()
    const face = renderer.getActiveCubeFace()
    const mip = renderer.getActiveMipmapLevel()
    const custom = renderer.getRenderObjectFunction()
    try {
      if (!custom) renderer.setRenderObjectFunction((object, scene, camera, geometry, material, group, lights, clipping, pass) => {
        if (object.castShadow) renderer.renderObject(object, scene, camera, geometry, this.caster(material), group, lights, clipping, pass)
      })
      renderer.setRenderTarget(this.target)
      renderer.render(scene, this.camera)
    } finally {
      if (!custom) renderer.setRenderObjectFunction(null)
      renderer.setRenderTarget(previous, face, mip)
    }
    this.ready = true
    return true
  }

  dispose() {
    this.ready = false
    this.target.dispose()
    this.depth.dispose()
    this.solid.dispose()
    for (const target of this.cutouts.keys()) this.release({ target })
  }
}
