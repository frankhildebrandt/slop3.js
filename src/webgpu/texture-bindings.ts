import { checkIdentifier } from './identifier.js'

export type TextureKind = '2d' | '3d' | 'cube' | 'depth' | 'unfilterable-float' | 'sampler' | 'comparison'
type Bindings = Record<string, TextureKind>
export type TextureResources<T extends Bindings> = {
  [K in keyof T]: T[K] extends 'sampler' | 'comparison' ? GPUSampler : GPUTexture
}

interface Options<T extends Bindings> {
  group?: number
  /** Optional uniform at binding 0, declared by the application and visible to both shader stages. */
  uniform?: GPUBuffer
  bindings: T
}

function channel(name: string, kind: TextureKind, binding: number) {
  checkIdentifier(name)
  const visibility = GPUShaderStage.FRAGMENT
  if (kind === 'sampler' || kind === 'comparison') {
    const type = kind === 'comparison' ? 'comparison' : 'filtering'
    const layout: GPUBindGroupLayoutEntry = { binding, visibility, sampler: { type } }
    return { name, binding, layout, wgsl: type === 'comparison' ? 'sampler_comparison' : 'sampler' }
  }
  if (!['2d', '3d', 'cube', 'depth', 'unfilterable-float'].includes(kind)) {
    throw new RangeError('Unsupported texture kind: ' + kind)
  }
  const viewDimension = kind === 'cube' || kind === '3d' ? kind : '2d'
  const sampleType = kind === 'depth' || kind === 'unfilterable-float' ? kind : 'float'
  const layout: GPUBindGroupLayoutEntry = { binding, visibility, texture: { sampleType, viewDimension } }
  const view: GPUTextureViewDescriptor = { dimension: viewDimension, aspect: kind === 'depth' ? 'depth-only' : 'all' }
  const wgsl = kind === 'depth' ? 'texture_depth_2d' : 'texture_' + viewDimension + '<f32>'
  return { name, binding, layout, wgsl, view }
}

/** Match fragment shader declarations, texture views and samplers by name. */
export class TextureBindings<const T extends Bindings> {
  readonly layout: GPUBindGroupLayout
  readonly wgsl: string
  private readonly channels
  private readonly uniform
  private cached?: { group: GPUBindGroup, values: (GPUTexture | GPUSampler)[], entries: GPUBindGroupEntry[] }

  constructor(private readonly device: GPUDevice, { group = 0, uniform, bindings }: Options<T>) {
    if (!Number.isInteger(group) || group < 0 || group >= device.limits.maxBindGroups) {
      throw new RangeError('Invalid WebGPU bind group index.')
    }
    this.uniform = uniform
    this.channels = Object.entries(bindings).map(([name, kind], i) => channel(name, kind, uniform ? i + 1 : i))
    if (!this.channels.length) throw new RangeError('Expected at least one named binding.')
    const entries = this.channels.map(c => c.layout)
    if (uniform) entries.unshift({ binding: 0, visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT, buffer: {} })
    this.layout = device.createBindGroupLayout({ entries })
    this.wgsl = this.channels.map(({ name, binding, wgsl }) =>
      `@group(${group}) @binding(${binding}) var ${name}: ${wgsl};`).join('\n')
  }

  /** Compare the current identities, including in-place edits. Unchanged draws allocate nothing. */
  get(resources: TextureResources<T>) {
    const cached = this.cached
    if (!cached) return this.build(resources)
    for (const { name, binding } of this.channels) {
      if (resources[name] !== cached.values[binding]) return this.build(resources)
    }
    return cached.group
  }

  private build(resources: TextureResources<T>) {
    const entries: GPUBindGroupEntry[] = []
    const values: (GPUTexture | GPUSampler)[] = []
    if (this.uniform) entries.push({ binding: 0, resource: { buffer: this.uniform } })
    for (const { name, binding, view } of this.channels) {
      const value = resources[name]
      if (!value) throw new TypeError('Missing binding: ' + name)
      values[binding] = value
      const resource = this.cached?.values[binding] === value ? this.cached.entries[binding].resource
        : view ? (value as GPUTexture).createView(view) : value as GPUSampler
      entries.push({ binding, resource })
    }
    const group = this.device.createBindGroup({ layout: this.layout, entries })
    this.cached = { group, values, entries }
    return group
  }

  /** Drop cached textures, views and samplers. All inputs remain caller-owned. */
  clear() {
    this.cached = undefined
  }
}
