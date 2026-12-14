import { skyNoiseGlsl, starfieldGlsl, skyVeilsGlsl } from 'slop3.js/webgl/sky-veils'

export const veils = [skyNoiseGlsl, starfieldGlsl, skyVeilsGlsl, /* glsl */ `
  vec3 iridescence(vec3 ray, float time, int kind) {
    vec2 point = ray.xz / (1. + abs(ray.y));
    return s3SkyVeil(ray, point, vec2(0., 1.), kind, time, .42, 2.);
  }
`]
