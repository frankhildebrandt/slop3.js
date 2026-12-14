import { cloudProfileGlsl, cloudDensityGlsl, cloudFieldGlsl, cloudMarchGlsl } from 'slop3.js/webgl/volumetric-clouds'

export const clouds = [cloudProfileGlsl, cloudDensityGlsl, cloudFieldGlsl, cloudMarchGlsl, /* glsl */ `
  S3CloudHit cloudDeck(highp sampler3D field, vec3 eye, vec3 ray, vec2 pixel, vec2 drift, float cover) {
    S3CloudBank bank = S3CloudBank(vec3(0., 120., 0.), vec3(2090., 67., 2090.),
      vec2(1., 0.), drift, vec2(0.), false, cover, 1., .43, 12);
    S3CloudSun sun = S3CloudSun(normalize(vec3(-.52, .29, .8)), .85, .93, 1., 0., 0.);
    S3CloudHit hit = s3MarchCloud(field, bank, sun, eye, ray, pixel);
    hit.color = s3CloudHaze(hit, vec3(.87, .64, .55), .17);
    return hit;
  }
`]
