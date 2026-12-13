import type { BufferGeometry, Matrix4, NodeMaterial, Object3D, Texture, TextureNode } from 'three/webgpu'

type Observer = ReturnType<NodeMaterial['setupObserver']>
export type Draw = Parameters<Observer['needsRefresh']>[0]
type Entry = { draw: Draw, geometry: BufferGeometry, world: Matrix4, revision: number, receiveShadow: boolean }

function unchanged(entry: Entry, object: Object3D, geometry: BufferGeometry, revision: number) {
  return entry.geometry === geometry && entry.revision === revision &&
    entry.receiveShadow === object.receiveShadow && entry.world.equals(object.matrixWorld)
}

/** The compiled graph includes textures added inside TSL functions, which material traversal misses. */
function sampledTextures(draw: Draw) {
  const textures = []
  for (const binding of draw.getBindingGroup('object')?.bindings ?? []) {
    if (!('isSampledTexture' in binding) || !('textureNode' in binding)) continue
    const node = binding.textureNode as TextureNode
    textures.push({ node, texture: node.value, version: node.value.version })
  }
  return textures
}

/** A graph shares its camera and light buffers. Each object has its own transform, alpha and texture bindings. */
export class StaticBindings {
  private readonly objects = new WeakMap<Object3D, Entry>()
  private textures?: ReturnType<typeof sampledTextures>
  private first?: Draw
  private pass = -1
  private revision = 0
  private version = -1
  private opacity = 1
  private alphaTest = 0

  constructor(private readonly updatesInPlace: (texture: Texture) => boolean) {}

  /**
   * An object may miss several texture replacements. In-place writes only need the first draw to upload
   * the contents, but the first allocation and any new texture must reach every object's bind group.
   */
  private beginPass(draw: Draw, pass: number) {
    this.pass = pass
    this.first = draw
    const { version, opacity, alphaTest } = draw.material
    if (version !== this.version || opacity !== this.opacity || alphaTest !== this.alphaTest) {
      this.version = version
      this.opacity = opacity
      this.alphaTest = alphaTest
      this.revision++
    }
    this.textures ??= sampledTextures(draw)
    for (const entry of this.textures) {
      const texture = entry.node.value
      if (texture === entry.texture && (texture.version === entry.version ||
        entry.version > 0 && this.updatesInPlace(texture))) continue
      entry.texture = texture
      entry.version = texture.version
      this.revision++
    }
  }

  /** Only a regular draw can establish the active graph, context and pipeline for this camera pass. */
  ready(object: Object3D, geometry: BufferGeometry, pass: number, camera: Draw['camera']) {
    const first = this.first
    if (!first || pass !== this.pass || first.camera !== camera) return
    const entry = this.objects.get(object)
    if (!entry || !unchanged(entry, object, geometry, this.revision)) return
    const { draw } = entry
    if (draw.context !== first.context || !draw.pipeline || draw.pipeline !== first.pipeline ||
      draw.initialNodesCacheKey !== first.initialNodesCacheKey || draw.clippingContextCacheKey !== first.clippingContextCacheKey) return
    return draw
  }

  needsRefresh(draw: Draw, pass: number) {
    const first = this.pass !== pass
    if (first) this.beginPass(draw, pass)
    const { geometry, object } = draw
    const { matrixWorld, receiveShadow } = object
    const entry = this.objects.get(object)
    if (!entry || entry.draw !== draw) {
      this.objects.set(object, { draw, geometry, world: matrixWorld.clone(), revision: this.revision, receiveShadow })
      return true
    }
    if (unchanged(entry, object, geometry, this.revision)) return first
    entry.geometry = geometry
    entry.receiveShadow = receiveShadow
    entry.world.copy(matrixWorld)
    entry.revision = this.revision
    return true
  }
}
