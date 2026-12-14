import { Material, type WebGLProgramParametersWithUniforms } from 'three'

/** Replace each line in a shader chunk and fail loudly when three.js no longer contains it. */
export function patchChunk(chunk: string, replacements: readonly (readonly [string, string])[]) {
  return replacements.reduce((source, [line, replacement]) => {
    if (!source.includes(line)) throw new Error(`Missing shader fragment: ${line}`)
    return source.replace(line, replacement)
  }, chunk)
}

/** A shader patch that can be switched at runtime; switching recompiles every material it was applied to. */
export abstract class ShaderFeature<M extends Material = Material> {
  private readonly materials = new Set<M>()
  private readonly installed = new WeakSet<M>()
  private on = false

  constructor(private readonly name: string) {}

  get enabled() { return this.on }

  set(enabled: boolean) {
    if (enabled === this.on) return
    this.on = enabled
    for (const material of this.materials) material.needsUpdate = true
  }

  /** Chain once. Call again when reusing a material after disposal to resume invalidation. */
  apply(material: M) {
    this.materials.add(material)
    if (this.installed.has(material)) return
    this.installed.add(material)
    material.addEventListener('dispose', () => this.materials.delete(material))
    const previous = material.onBeforeCompile
    const key = material.customProgramCacheKey === Material.prototype.customProgramCacheKey
      ? () => previous.toString() : material.customProgramCacheKey.bind(material)
    material.customProgramCacheKey = () => `${key()}|${this.name}-${this.on}`
    material.onBeforeCompile = (shader, renderer) => {
      previous.call(material, shader, renderer)
      if (this.on) this.patch(shader)
    }
    if (this.on) material.needsUpdate = true
  }

  protected abstract patch(shader: WebGLProgramParametersWithUniforms): void
}
