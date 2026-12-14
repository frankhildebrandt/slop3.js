import { solarDiscGlsl } from 'slop3.js/webgl/solar-disc'

export const sunlight = [solarDiscGlsl, /* glsl */ `
  vec3 sunLight(vec3 ray, vec3 sun, float radius, float transmission) {
    float edge = max(.0006, length(fwidth(ray)) * .53);
    float warmth = 1. - smoothstep(.015, .43, sun.y);
    return s3SolarDisc(distance(ray, sun), radius, edge, warmth, 0., transmission);
  }
`]
