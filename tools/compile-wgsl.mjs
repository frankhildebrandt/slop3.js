import { parseGlsl, validate, writeWgsl } from 'naga-wasm'

/** WGSL has no direct equivalent for the scalar GLSL checks used by exposure adaptation. */
const scalarChecks = `
#define isnan(v) ((floatBitsToUint(v) & 0x7fffffffu) > 0x7f800000u)
#define isinf(v) ((floatBitsToUint(v) & 0x7fffffffu) == 0x7f800000u)
`

/** Mirror the four vec4 slots in playback. Use separate textures and one clamp sampler in the lens pass. */
const header = `#version 450
${scalarChecks}
layout(std140, set=0, binding=0) uniform Controls {
  vec2 size; float time; float travel;
  vec2 look; float focus; float pad; vec4 dial; vec4 past;
};
layout(location=0) out vec4 pixel;
`
const inputs = `
layout(set=0, binding=1) uniform texture2D source;
layout(set=0, binding=2) uniform sampler brush;
`
const history = 'layout(set=0, binding=3) uniform texture2D previous;\n'

/** Keep GL texture coordinates in the offscreen image. Flip Y and its derivative at presentation. */
function fragment(source, { screen, post, previous, volume }) {
  if (screen) {
    source = source.replace(/\bgl_FragCoord\b/g, 'vec4(gl_FragCoord.x, size.y - gl_FragCoord.y, gl_FragCoord.zw)')
      .replace(/\bdFdy\(/g, '-dFdy(')
  }
  if (volume) return header + inputs.replace('texture2D source', 'texture3D volume') + source
    .replace(/\b(?:highp\s+)?sampler3D\b/g, 'texture3D')
    .replace(/\b(texture|textureLod|textureSize)\(\s*(\w+)\s*,/g, '$1(sampler3D($2, brush),')
  if (!post) return header + source
  return header + inputs + (previous ? history : '') + source
    .replace(/\b(?:highp\s+)?sampler2D\b/g, 'texture2D')
    .replace(/\b(texture|textureLod|textureSize|textureGrad|texelFetch)\(\s*(\w+)\s*,/g, '$1(sampler2D($2, brush),')
}

/** Translate only the gallery's fullscreen GLSL dialect, during the build. */
export function compileWgsl(vertex, { fragment: base, post, historySeconds, volume }) {
  function pass(source, options) {
    const module = parseGlsl(fragment(source, options), { stage: 'fragment' })
    let info
    try {
      info = validate(module)
      return 'diagnostic(off, derivative_uniformity);\n' + vertex + writeWgsl(module, info)
    } finally {
      info?.free()
      module.free()
    }
  }

  return {
    volume,
    fragment: pass(base, { screen: !post, volume }),
    post: post && pass(post, { screen: true, post: true, previous: !!historySeconds }),
    historySeconds,
  }
}
