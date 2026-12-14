import { cloudDensityGlsl } from 'slop3.js/webgl/cloud-density'

export const clouds = [cloudDensityGlsl, /* glsl */ `
  float cloudBank(float broad, float fine, float height, float cover) {
    vec2 profile = vec2(broad, mix(broad, fine, .31));
    return s3CloudDensity(profile, height, cover);
  }
`]
