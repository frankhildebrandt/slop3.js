import type { BufferGeometry, Camera, Material, Scene, WebGPURenderer } from 'three/webgpu'
import type { GeometryPage } from './geometry-page.js'
import { PulledGeometry } from './pulled-geometry.js'
import { VisibleRanges, type Span } from '../ranges.js'
import type { StaticGeometry } from './static-geometry.js'

type RenderArgs = Parameters<WebGPURenderer['renderObject']>
type Lights = RenderArgs[6]
type Clipping = NonNullable<RenderArgs[7]>
export type Submit = (mesh: GeometryPage['mesh'], scene: Scene, camera: Camera, lights: Lights, clipping: Clipping) => void

/** Only this adapter depends on the WebGPU backend of Three r183. */
interface Backend {
  get(key: object): { buffer?: GPUBuffer }
  updateAttribute(attribute: object): void
  destroyAttribute(attribute: object): void
  finishRender(context: object): void
}

interface Run {
  page: GeometryPage
  scene: Scene
  camera: Camera
  material: Material
  lights: Lights
  clipping: Clipping
  receiveShadow: boolean
}

/** Accumulate adjacent compatible meshes, preserving the caller's visibility decisions and draw order. */
export class IndexedPass {
  private readonly backend
  private readonly finish
  private readonly pending: Span[] = []
  private readonly layouts = new Map<GeometryPage, ReturnType<GeometryPage['begin']>>()
  private copies?: GPUCommandEncoder
  private run?: Run
  private count = 0

  constructor(renderer: WebGPURenderer, private readonly device: GPUDevice,
    readonly storage: StaticGeometry, private readonly submit: Submit) {
    const backend = this.backend = renderer.backend as unknown as Backend
    this.finish = backend.finishRender
    backend.finishRender = context => {
      this.end()
      this.finish.call(backend, context)
    }
  }

  append(geometry: BufferGeometry, object: RenderArgs[0], scene: Scene, camera: Camera, material: Material,
    lights: Lights, clipping: Clipping) {
    const slice = this.storage.get(geometry, object.matrixWorld, material)
    if (!slice) return false
    const { page } = slice
    const { receiveShadow } = object
    const run = this.run
    if (!run || run.page !== page || run.scene !== scene || run.camera !== camera || run.material !== material ||
      run.lights !== lights || run.clipping !== clipping || run.receiveShadow !== receiveShadow) {
      this.flush()
      this.run = { page, scene, camera, material, lights, clipping, receiveShadow }
    }
    let layout = this.layouts.get(page)
    if (!layout) {
      layout = page.begin(camera)
      this.layouts.set(page, layout)
      if (page.geometry instanceof PulledGeometry) page.geometry.addEventListener('dispose', this.release)
    }
    if (!layout.fits(this.count + slice.indices.count, this.pending.length + 1)) return false
    this.pending.push(slice.indices)
    this.count += slice.indices.count
    return true
  }

  /** Flush before any other draw. A page can appear repeatedly, so each run needs a distinct output range. */
  flush() {
    if (!this.count) return
    const { page, scene, camera, material, lights, clipping, receiveShadow } = this.run!
    const { mesh, geometry } = page
    mesh.material = material
    mesh.receiveShadow = receiveShadow
    const layout = this.layouts.get(page)!
    const start = layout.start(this.pending, this.count)
    geometry.setDrawRange(start, this.count)
    this.submit(mesh, scene, camera, lights, clipping)
    if (!(layout instanceof VisibleRanges)) {
      const target = this.backend.get(geometry.index!).buffer!
      layout.write(this.pending, start, target, (source, destination, count) => {
        const copies = this.copies ??= this.device.createCommandEncoder()
        copies.copyBufferToBuffer(page.source!, source * 4, target, destination * 4, count * 4)
      })
    }
    this.pending.length = this.count = 0
    this.run = undefined
  }

  /** Finish uploads and any index copies before Three submits the camera pass consuming them. */
  private end() {
    this.flush()
    if (!this.layouts.size) return
    for (const page of this.layouts.keys()) {
      if (page.geometry instanceof PulledGeometry) {
        const { vertices, indices, table, ranges } = page.geometry
        if (vertices.updateRanges.length) this.backend.updateAttribute(vertices)
        if (indices.updateRanges.length) this.backend.updateAttribute(indices)
        table.addUpdateRange(ranges.offset, ranges.length)
        this.backend.updateAttribute(table)
      } else if (page.vertices.updateRanges.length) this.backend.updateAttribute(page.geometry.attributes.position)
    }
    const { transforms } = this.storage
    if (transforms.updateRanges.length) this.backend.updateAttribute(transforms)
    if (this.copies) {
      this.device.queue.submit([this.copies.finish()])
      this.copies = undefined
    }
    this.layouts.clear()
    this.run = undefined
  }

  private readonly release = ({ target }: { target: BufferGeometry }) => {
    if (!(target instanceof PulledGeometry)) return
    target.removeEventListener('dispose', this.release)
    for (const attribute of [target.indices, target.vertices, target.table]) {
      if (this.backend.get(attribute).buffer) this.backend.destroyAttribute(attribute)
    }
  }

  dispose() {
    this.backend.finishRender = this.finish
    if (this.backend.get(this.storage.transforms).buffer) this.backend.destroyAttribute(this.storage.transforms)
    this.storage.dispose()
  }
}
