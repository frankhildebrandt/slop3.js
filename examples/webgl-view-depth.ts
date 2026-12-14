import { viewDepthGlsl, reprojectionGlsl } from 'slop3.js/webgl/view-depth'

export const flightPath = [viewDepthGlsl, reprojectionGlsl, /* glsl */ `
  vec2 flightOrigin(vec2 uv, float depth, mat4 inverseLens, mat4 oldView) {
    vec3 position = s3ViewPosition(uv, depth, inverseLens);
    return s3PreviousUv(position, oldView);
  }
`]
