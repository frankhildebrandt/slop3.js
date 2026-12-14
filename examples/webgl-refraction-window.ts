import { refractionWindowGlsl } from 'slop3.js/webgl/refraction-window'

export const snell = [refractionWindowGlsl, /* glsl */ `
  vec4 airView(vec3 ray, float depth) {
    float index = s3WaterIndex(depth);
    float visible = s3SkyWindow(ray.y, depth, index, 1.);
    if (visible <= 0.) return vec4(0.);
    return vec4(refract(ray, vec3(0., -1., 0.), index), visible);
  }
`]
