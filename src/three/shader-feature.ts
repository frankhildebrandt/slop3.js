import { Material, ShaderChunk, type WebGLProgramParametersWithUniforms } from 'three'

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

const POINT_LOOP = '#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )'
const DIRECT = 'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );'
const GUARD = 'if ( directLight.visible ) '

/**
 * Let lit materials skip the lighting model for point lights that contribute nothing, including unlit slots (intensity 0) and
 * pixels beyond a light's reach. The scene keeps a fixed number of point lights so their shaders compile once. This
 * keeps the unused ones nearly free. Patches three's shared chunk once, before any material compiles.
 */
export function skipDarkPointLights() {
  const chunk = ShaderChunk.lights_fragment_begin
  const loop = chunk.indexOf(POINT_LOOP)
  const call = chunk.indexOf(DIRECT, loop)
  if (loop < 0 || call < 0) throw new Error('Point light loop missing in lights_fragment_begin.')
  if (chunk.slice(call - GUARD.length, call) === GUARD) return
  ShaderChunk.lights_fragment_begin = chunk.slice(0, call) + GUARD + chunk.slice(call)
}
