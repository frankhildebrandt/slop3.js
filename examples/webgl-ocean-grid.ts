import { oceanGridGlsl, swellFadeGlsl } from 'slop3.js/webgl/ocean-grid'

export const tide = [oceanGridGlsl, swellFadeGlsl, /* glsl */ `
  vec3 waterVertex(vec2 cell, vec2 eye, float crest) {
    vec2 point = s3OceanGrid(cell * 480., cell, eye, vec2(0.), vec2(480.), 106.);
    float fade = s3SwellFade(distance(eye, point), vec4(1., 4., 32., 49.));
    return vec3(point.x, crest * fade, point.y);
  }
`]
