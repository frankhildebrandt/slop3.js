import { waterFresnelGlsl, waterGlintGlsl } from 'slop3.js/webgl/water-glint'

export const glitter = [waterFresnelGlsl, waterGlintGlsl, /* glsl */ `
  vec4 sunPath(vec3 normal, vec3 eye, vec3 sun, float visible) {
    float facing = clamp(dot(normal, eye), 0., 1.);
    float lobe = s3SunGlint(normal, eye, sun);
    vec3 shine = s3WaterHighlight(lobe, visible, 0., 0., .32);
    return vec4(shine, s3WaterFresnel(facing, true));
  }
`]
