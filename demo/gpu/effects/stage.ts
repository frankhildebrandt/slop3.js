export type TargetFormat = 'rgba8unorm' | 'rgba16float' | 'r16float' | 'depth32float' | 'rgb10a2unorm'
export type Pixels = Uint8Array<ArrayBuffer> | Uint8ClampedArray<ArrayBuffer> | Float32Array<ArrayBuffer>
export interface ImageSpec {
  size: number
  format: 'rgba8unorm' | 'r8unorm' | 'rgba32float'
  depth?: number
  cube?: boolean
}
export interface ImageSource extends ImageSpec { levels: Pixels[] }

export interface Pipeline {
  color?: TargetFormat | null
  depth?: 'write' | 'read'
  blend?: 'alpha' | 'add'
  mesh?: { vertices: number, instances: number }
}

/** The same simulation and material data drive both backends. R is a native binding resource. */
export interface Inputs<R> {
  readonly linear: R
  prepare?: (values: Float32Array, seconds: number) => void
  buffer(size: number): { view: R, write(data: Float32Array<ArrayBuffer>): void }
  sampler(options: GPUSamplerDescriptor): R
  texture(spec: ImageSpec, levels?: number): { view: R, update(pixels: Pixels, level?: number): R }
}

export function input<R>(stage: Inputs<R>, source: ImageSource) {
  const texture = stage.texture(source, source.levels.length)
  source.levels.forEach((pixels, level) => texture.update(pixels, level))
  return texture.view
}

export interface Stage<R, T extends R, L> extends Inputs<R> {
  readonly normalizedColor?: boolean
  target(width: number, height: number, format?: TargetFormat): T
  layer(shader: string, options?: Pipeline): Promise<(...bindings: R[]) => L>
}

export type Paint<T, L> = (color: T | 'screen' | null, layers: L[], depth?: T) => void
export type Draw<T, L> = (paint: Paint<T, L>) => void
export type Resize<T, L> = (width: number, height: number) => Draw<T, L>
export type Compose = <R, T extends R, L>(stage: Stage<R, T, L>) => Promise<Resize<T, L>>

/** Share one depth attachment across all layers of a miniature. The stage owns it until resize. */
export function depthScene<R, T extends R, L>(stage: Stage<R, T, L>, layers: L[]): Resize<T, L> {
  return (width, height) => {
    const depth = stage.target(width, height, 'depth32float')
    return draw => draw('screen', layers, depth)
  }
}
