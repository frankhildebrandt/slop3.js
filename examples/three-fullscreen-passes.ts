import { FullscreenPasses } from 'slop3.js/three/fullscreen-passes'
import type { Node, WebGPURenderer } from 'three/webgpu'
import { uniform, uv, vec2, vec3, vec4 } from 'three/tsl'

/** Build once per drawing-buffer size. Use a fragment node or texture(input).rgb as the source. */
export function colorSplit(source: Node<'vec3'>, width: number, height: number, hdr = true) {
  const passes = new FullscreenPasses(width, height, { hdr })
  const pixels = uniform(4)
  const contrast = uniform(1)
  const image = passes.write(source)
  const shift = vec2(pixels.div(width), 0)
  const split = passes.write(vec3(image.sample(uv().add(shift)).r, image.g, image.sample(uv().sub(shift)).b))
  const color = split.rgb.sub(.5).mul(contrast).add(.5).clamp()
  passes.pass(vec4(color, 1))
  return {
    pixels, contrast,
    render: (renderer: WebGPURenderer) => passes.render(renderer),
    dispose: () => passes.dispose(),
  }
}
