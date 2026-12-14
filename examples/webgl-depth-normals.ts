import { viewDepthGlsl, depthNormalsGlsl, depthNormalAtGlsl } from 'slop3.js/webgl/depth-normals'

export const normals = [viewDepthGlsl, depthNormalsGlsl, depthNormalAtGlsl, /* glsl */ `
  vec3 stoneNormal(highp sampler2D depth, vec2 uv, vec3 point, mat4 inverseLens) {
    vec2 stepUv = 1. / vec2(textureSize(depth, 0));
    return s3NormalAt(depth, uv, stepUv, point, inverseLens);
  }
`]
