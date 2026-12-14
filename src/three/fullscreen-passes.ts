import { DepthTexture, HalfFloatType, LinearSRGBColorSpace, NodeMaterial, NoToneMapping, QuadMesh, RedFormat, RenderTarget, UnsignedByteType } from 'three/webgpu'
import type { Node, TextureNode, WebGPURenderer } from 'three/webgpu'
import { texture, textureLoad, uv, vec2, vec3, vec4 } from 'three/tsl'

function checkSize(width: number, height: number) {
  if (!Number.isSafeInteger(width) || width < 1 || !Number.isSafeInteger(height) || height < 1) {
    throw new RangeError('Expected positive integer drawing-buffer dimensions.')
  }
}

/** Build an ordered chain of Three.js fullscreen draws once per view size. */
export class FullscreenPasses {
  private readonly steps: { quad: QuadMesh; target: RenderTarget | null }[] = []
  private readonly resources: { dispose(): void }[] = []
  private readonly scratch: RenderTarget[] = []
  private index = 0

  private readonly colorType

  constructor(readonly width: number, readonly height: number, { hdr = true }: { hdr?: boolean } = {}) {
    checkSize(width, height)
    this.colorType = hdr ? HalfFloatType : UnsignedByteType
  }

  /** Allocate a dedicated color target (half-float by default) owned by this chain. */
  buffer(width = this.width, height = this.height) {
    checkSize(width, height)
    const target = new RenderTarget(width, height, { type: this.colorType, depthBuffer: false })
    this.resources.push(target)
    return target
  }

  /** Store RGB with opaque alpha. Without a target the returned texture is overwritten two scratch writes later. */
  write(color: Node, target: RenderTarget = this.next()): TextureNode {
    this.pass(vec4(vec3(color), 1), target)
    return texture(target.texture)
  }

  private next() {
    const index = this.index
    this.index = 1 - index
    return this.scratch[index] ??= this.buffer()
  }

  /** Append a fragment output to a borrowed target or the canvas. */
  pass(output: Node, target: RenderTarget | null = null) {
    const material = new NodeMaterial()
    material.fragmentNode = output
    material.depthWrite = material.depthTest = false
    this.resources.push(material)
    this.steps.push({ quad: new QuadMesh(material), target })
    return material
  }

  /** Copy sample zero of a multisampled WebGPU depth texture into an ordinary sampleable depth attachment. */
  resolveDepth(source: DepthTexture) {
    const { width, height } = source.image
    checkSize(width, height)
    const depth = new DepthTexture(width, height)
    const target = new RenderTarget(width, height, { depthTexture: depth, format: RedFormat })
    this.resources.push(depth, target)
    const material = this.pass(vec4(0), target)
    material.depthWrite = material.depthTest = true
    material.colorWrite = false
    material.depthNode = textureLoad(source, uv().mul(vec2(width, height))).r
    return texture(depth)
  }

  /** Run without world drawing hooks, keeping tone mapping and draw statistics local to the pass chain. */
  render(renderer: WebGPURenderer) {
    const previous = renderer.getRenderTarget()
    const face = renderer.getActiveCubeFace()
    const mip = renderer.getActiveMipmapLevel()
    const draw = renderer.getRenderObjectFunction()
    const { toneMapping, outputColorSpace } = renderer
    const { drawCalls, triangles } = renderer.info.render
    try {
      renderer.setRenderObjectFunction(null)
      renderer.toneMapping = NoToneMapping
      renderer.outputColorSpace = LinearSRGBColorSpace
      for (const { quad, target } of this.steps) {
        renderer.setRenderTarget(target)
        quad.render(renderer)
      }
    } finally {
      renderer.setRenderObjectFunction(draw)
      renderer.toneMapping = toneMapping
      renderer.outputColorSpace = outputColorSpace
      renderer.info.render.drawCalls = drawCalls
      renderer.info.render.triangles = triangles
      renderer.setRenderTarget(previous, face, mip)
    }
  }

  dispose() {
    for (const resource of this.resources) resource.dispose()
    this.resources.length = this.steps.length = this.scratch.length = 0
    this.index = 0
  }
}
