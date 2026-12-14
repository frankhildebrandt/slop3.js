import { volumePhaseGlsl, volumeMarchGlsl } from 'slop3.js/webgl/volumetric-light'

export const shafts = [volumePhaseGlsl, volumeMarchGlsl, /* glsl */ `
  float sunDust(vec3 point, vec3 sun, float density, float jitter) {
    vec3 ray = normalize(point);
    float amount = s3VolumeMarch(vec3(0.), ray, length(point), density, jitter);
    return amount * s3VolumePhase(dot(ray, sun), .62);
  }
`]
