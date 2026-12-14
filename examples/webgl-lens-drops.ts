import { lensHashGlsl, lensDropsGlsl } from 'slop3.js/webgl/lens-drops'

export const drops = [lensHashGlsl, lensDropsGlsl, /* glsl */ `
  vec3 windowDrops(vec2 uv, float aspect, float seconds, float rain) {
    if (rain <= .01) return vec3(0.);
    vec3 large = s3Drops(uv, aspect, 5., seconds, .22, rain);
    vec3 mist = s3Drops(uv + .37, aspect, 11., seconds, .35, rain);
    return vec3(large.xy + .45 * mist.xy, max(large.z, mist.z));
  }
`]
