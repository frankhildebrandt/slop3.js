import { ShaderFeature, patchChunk } from 'slop3.js/three/shader-feature'
import type { WebGLProgramParametersWithUniforms } from 'three'

export class Stripes extends ShaderFeature {
  constructor() { super('stripes') }

  protected patch(shader: WebGLProgramParametersWithUniforms) {
    shader.fragmentShader = patchChunk(shader.fragmentShader, [
      ['#include <color_fragment>', `
        #include <color_fragment>
        float stripe = smoothstep(-.1, .1, sin(36.0 * vViewPosition.y));
        diffuseColor.rgb *= mix(vec3(.10,.38,.48), vec3(1.,.76,.32), stripe);
      `],
    ])
  }
}
