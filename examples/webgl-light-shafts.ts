import { shaftMaskGlsl, lightShaftsGlsl } from 'slop3.js/webgl/light-shafts'

export const occlusion = [shaftMaskGlsl, /* glsl */ `
  vec3 sunMask(vec3 sky, vec2 uv, vec2 sun, float aspect, float visibility) {
    return s3ShaftMask(sky, uv, sun, aspect) * visibility;
  }
`]

export const rays = [lightShaftsGlsl, /* glsl */ `
  vec3 beams(sampler2D mask, vec2 uv, vec2 sun, float jitter) {
    return s3LightShafts(mask, uv, sun, .86, jitter);
  }
`]
