import { glProgram, type GlBinding, type GlShaders } from 'slop3.js/webgl/program'
import type { Draw, ImageSpec, Paint, Pipeline, Stage, TargetFormat } from '../gpu/effects/stage.js'
import { uniform } from './resources.js'
import { filter, image } from './fields.js'
import { Targets, type Target } from './targets.js'

type Layer = () => void

/** Bind the original pass inputs by slot. Compile only the chosen scene's shader pairs. */
export class GlStage implements Stage<GlBinding, Target, Layer> {
  private readonly cleanup: (() => void)[] = []
  private readonly targets: Targets
  private readonly frame: ReturnType<typeof uniform>
  readonly linear: GlBinding
  prepare?: (values: Float32Array) => void
  private index = 0

  constructor(private readonly gl: WebGL2RenderingContext, private readonly pairs: GlShaders[]) {
    this.targets = new Targets(gl)
    this.linear = this.sampler({ minFilter: 'linear', magFilter: 'linear' })
    this.frame = uniform(gl, 64)
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)
    gl.depthFunc(gl.LEQUAL)
    gl.clearColor(0, 0, 0, 1)
  }

  buffer(size: number) {
    const view = uniform(this.gl, size)
    this.cleanup.push(view.dispose)
    return { view, write: view.write }
  }

  sampler(options: GPUSamplerDescriptor) {
    const binding = filter(this.gl, options)
    this.cleanup.push(() => this.gl.deleteSampler(binding.sampler))
    return binding
  }

  texture(spec: ImageSpec, levels = 1) {
    const field = image(this.gl, spec, levels)
    this.cleanup.push(() => this.gl.deleteTexture(field.view.texture))
    return field
  }

  get normalizedColor() { return !this.targets.hdr }

  target(width: number, height: number, format: TargetFormat = 'rgba16float') {
    return this.targets.create(width, height, format)
  }

  async layer(_shader: string, { depth, blend, mesh }: Pipeline = {}) {
    const gl = this.gl
    const source = this.pairs[this.index++]
    if (!source) throw new Error('Missing WebGL render pass.')
    const program = glProgram(gl, source)
    this.cleanup.push(program.dispose)
    return (...inputs: GlBinding[]) => {
      const use = program.bind([this.frame, ...inputs])
      return () => {
        use()
        if (depth) gl.enable(gl.DEPTH_TEST)
        else gl.disable(gl.DEPTH_TEST)
        gl.depthMask(depth === 'write')
        if (blend) {
          gl.enable(gl.BLEND)
          gl.blendFuncSeparate(gl.SRC_ALPHA, blend === 'add' ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE)
        } else gl.disable(gl.BLEND)
        if (mesh) gl.drawArraysInstanced(gl.TRIANGLES, 0, mesh.vertices, mesh.instances)
        else gl.drawArrays(gl.TRIANGLES, 0, 3)
      }
    }
  }

  private readonly paint: Paint<Target, Layer> = (color, layers, depth) => {
    this.targets.begin(color, depth)
    for (const draw of layers) draw()
  }

  submit(values: Float32Array<ArrayBuffer>, render: Draw<Target, Layer>) {
    this.frame.write(values)
    render(this.paint)
  }

  release() { this.targets.release() }

  dispose() {
    this.release()
    this.frame.dispose()
    for (const release of this.cleanup) release()
    this.cleanup.length = 0
  }
}
