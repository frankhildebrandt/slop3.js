import { viewDepthGlsl, autofocusGlsl } from 'slop3.js/webgl/autofocus'

export const focus = [viewDepthGlsl, autofocusGlsl, /* glsl */ `
  float flowerFocus(highp sampler2D depth, vec2 point, vec2 planes) {
    vec2 stepUv = 3. / vec2(textureSize(depth, 0));
    return s3AutoFocus(depth, point, stepUv, planes, planes.x, planes);
  }
`]
