/** Attachments for a single color pass with optional depth. Extra pass state is never retained. */
export interface PipelineTarget {
  readonly colorFormat: GPUTextureFormat
  readonly depthFormat?: GPUTextureFormat
  readonly sampleCount: number
}

/** Shader stages and fixed state that a material chooses independently of its render target. */
export interface PipelineVariant {
  readonly label?: string
  readonly layout: GPUPipelineLayout | 'auto'
  readonly vertex: GPUVertexState
  readonly fragment: Omit<GPUFragmentState, 'targets'>
  readonly primitive?: GPUPrimitiveState
  readonly color?: Omit<GPUColorTargetState, 'format'>
  /** Defaults to an unconditional pass without depth writes if a depth attachment is present. */
  readonly depthStencil?: Omit<GPUDepthStencilState, 'format'>
}

type Entry = PipelineTarget & { pipeline: GPURenderPipeline }

/** Cache single-color render pipelines for one device. Keep variant names and descriptors stable until clear(). */
export class RenderPipelines<Mode extends string> {
  private readonly entries = new Map<Mode, Entry[]>()

  constructor(private readonly device: GPUDevice, private readonly describe: (mode: Mode) => PipelineVariant) {}

  get(mode: Mode, { colorFormat, depthFormat, sampleCount }: PipelineTarget): GPURenderPipeline {
    const entries = this.entries.get(mode)
    if (entries) for (const entry of entries) {
      if (entry.colorFormat === colorFormat && entry.depthFormat === depthFormat && entry.sampleCount === sampleCount) {
        return entry.pipeline
      }
    }
    if (!Number.isSafeInteger(sampleCount) || sampleCount < 1) throw new RangeError('Expected a positive integer sampleCount.')
    const { color, fragment, depthStencil, ...state } = this.describe(mode)
    if (depthStencil && !depthFormat) throw new Error('The pipeline requires a depthFormat on this pass.')
    const pipeline = this.device.createRenderPipeline({
      ...state,
      fragment: { ...fragment, targets: [{ ...color, format: colorFormat }] },
      depthStencil: depthFormat ? {
        ...depthStencil, format: depthFormat,
        depthWriteEnabled: depthStencil?.depthWriteEnabled ?? false,
        depthCompare: depthStencil?.depthCompare ?? 'always',
      } : undefined,
      multisample: { count: sampleCount },
    })
    const entry = { colorFormat, depthFormat, sampleCount, pipeline }
    if (entries) entries.push(entry)
    else this.entries.set(mode, [entry])
    return pipeline
  }

  /** Release the cached references after a shader or layout change. The caller owns the device and layouts. */
  clear() { this.entries.clear() }
}
