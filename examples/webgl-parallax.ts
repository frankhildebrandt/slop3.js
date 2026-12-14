import { tangentFrameGlsl, parallaxGlsl } from 'slop3.js/webgl/parallax'

export const reliefMap = [tangentFrameGlsl, parallaxGlsl, /* glsl */ `
  vec2 engrave(highp sampler2D heights, vec2 uv, vec3 position, vec3 normal, float tile, float depth) {
    return s3Parallax(heights, uv, position, normal, tile, depth * tile, .06 * tile);
  }
`]
