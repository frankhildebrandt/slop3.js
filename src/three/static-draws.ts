import { DoubleSide, REVISION } from 'three/webgpu'
import type { Material, NodeMaterial, Texture, WebGPURenderer } from 'three/webgpu'
import { StaticBindings, type Draw } from './static-bindings.js'

export type { Draw } from './static-bindings.js'
type Submit = (draw: Draw, info: WebGPURenderer['info']) => void
/** Optional factory for an application-owned submission path on a compatible backend. */
export type Submission = (backend: object) => Submit
type Prepared = { graphs: WeakMap<Draw['object'], StaticBindings>, restore: () => void }

/** Reuse prepared Three r183 WebGPU draws for immutable meshes sharing a dedicated node material. */
export class StaticDraws {
  private readonly active = new Map<Material, Prepared>()
  private draw?: Submit

  constructor(backend: object, private readonly updatesInPlace: (texture: Texture) => boolean = () => false,
    submit?: Submission) {
    if (REVISION === '183' && 'isWebGPUBackend' in backend && backend.isWebGPUBackend === true &&
      'draw' in backend && typeof backend.draw === 'function') {
      this.draw = submit ? submit(backend) : backend.draw.bind(backend)
    }
  }

  /** Prepare once before compilation. A material may compile several graphs, each with its own bindings. */
  prepare(...materials: NodeMaterial[]) {
    if (!this.draw) return
    for (const material of materials) {
      if (this.active.has(material)) continue
      const graphs = new WeakMap<Draw['object'], StaticBindings>()
      const setup = material.setupObserver
      let attached = true
      const prepare: typeof setup = builder => {
        const observer = setup.call(material, builder)
        if (observer.hasAnimation || !attached) return observer
        const bindings = new StaticBindings(this.updatesInPlace)
        const refresh = observer.needsRefresh
        observer.needsRefresh = (draw, frame) => {
          if (!attached) return refresh.call(observer, draw, frame)
          if (draw.material !== material) return true
          graphs.set(draw.object, bindings)
          return bindings.needsRefresh(draw, frame.renderId)
        }
        return observer
      }
      const restore = () => {
        attached = false
        if (material.setupObserver === prepare) material.setupObserver = setup
        material.removeEventListener('dispose', restore)
        this.active.delete(material)
      }
      this.active.set(material, { graphs, restore })
      material.setupObserver = prepare
      material.addEventListener('dispose', restore)
    }
  }

  /**
   * Call for ungrouped, single-pass draws in one scene. On false call renderer.renderObject normally.
   * The first regular draw of each graph establishes the camera, pipeline and shared uniforms for this pass.
   */
  submit(info: WebGPURenderer['info'], object: Draw['object'], geometry: Draw['geometry'], material: Material,
    camera: Draw['camera'], lights: Draw['lightsNode'], clipping: Draw['clippingContext']) {
    if (material.transparent && material.side === DoubleSide && !material.forceSinglePass) return false
    const draw = this.active.get(material)?.graphs.get(object)?.ready(object, geometry, info.calls, camera)
    if (!this.draw || !draw || draw.material !== material || draw.lightsNode !== lights ||
      draw.clippingContext !== clipping || draw.group || draw.bundle) return false
    draw.camera = camera
    this.draw(draw, info)
    return true
  }

  /** Detach all material hooks, including those used by already compiled observers. */
  dispose() {
    for (const entry of this.active.values()) entry.restore()
    this.draw = undefined
  }
}
