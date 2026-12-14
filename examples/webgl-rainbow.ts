import { rainbowGlsl } from 'slop3.js/webgl/rainbow'

export const bows = [rainbowGlsl, /* glsl */ `
  vec3 doubleBow(vec3 ray, vec3 sun, float strength) {
    vec4 radii = vec4(40.2, 42.4, 50.5, 53.8);
    return s3Rainbow(ray, sun, strength, radii);
  }
`]
