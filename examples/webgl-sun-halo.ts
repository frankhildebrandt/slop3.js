import { sunHaloGlsl } from 'slop3.js/webgl/sun-halo'

export const iceHalo = [sunHaloGlsl, /* glsl */ `
  vec3 iceCrystals(vec3 ray, vec3 sun, float amount) {
    return s3SunHalo(ray, sun, amount);
  }
`]
