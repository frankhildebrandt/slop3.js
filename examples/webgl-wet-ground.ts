import { skyNoiseGlsl, wetGroundGlsl, wetSheenGlsl } from 'slop3.js/webgl/wet-ground'

export const wetSurface = [skyNoiseGlsl, wetGroundGlsl, wetSheenGlsl, /* glsl */ `
  vec3 pavement(vec3 p, float wetness, float facing) {
    S3WetGround wet = s3WetGround(p, 1., wetness, 1., 1.);
    float albedo = s3WetAlbedo(wet.damp, wet.pools, wet.variation);
    float sheen = s3WetSheen(facing, wet.damp, wet.pools, 1.);
    return vec3(albedo, sheen, wet.pools);
  }
`]
