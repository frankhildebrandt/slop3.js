import { lightSampleGlsl, lightVolumeGlsl } from 'slop3.js/webgl/light-volume'

export const lighting = [lightSampleGlsl, lightVolumeGlsl, /* glsl */ `
  vec3 roomLight(highp sampler3D field, vec3 cell, float sky, float cover, vec3 lamps) {
    vec3 size = vec3(textureSize(field, 0));
    vec2 weights = s3VolumeWeights(cell, size, sky);
    vec3 indirect = s3LightSample(field, cell, size, .15);
    return lamps * (1. - weights.y) + s3VolumeLight(indirect, weights, cover, 2., 1.);
  }
`]
