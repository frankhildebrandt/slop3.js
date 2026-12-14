import { windGrassGlsl } from 'slop3.js/webgl/wind-grass'

export const stems = [windGrassGlsl, /* glsl */ `
  vec3 stemPoint(vec3 root, float height, float heading, float t, vec2 wind, float seconds) {
    vec3 shape = vec3(height, heading, .04);
    return root + s3GrassBlade(vec2(0., t), root.xz, shape, wind, seconds, 0.);
  }
`]
