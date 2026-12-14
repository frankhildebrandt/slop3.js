import { cavityPaintGlsl } from 'slop3.js/webgl/cavity-paint'

export const cavityPaint = [cavityPaintGlsl, /* glsl */ `
  vec3 paintCeramic(vec3 base, float cavity, vec3 normal) {
    return base * s3CavityPaint(cavity, 3.5, vec3(.36, .15, .19), normal.y);
  }
`]
