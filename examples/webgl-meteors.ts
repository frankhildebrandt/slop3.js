import { skyNoiseGlsl, meteorsGlsl } from 'slop3.js/webgl/meteors'

export const shower = [skyNoiseGlsl, meteorsGlsl, /* glsl */ `
  vec3 shootingStars(vec2 point, float seconds, float amount) {
    float trails = 0.;
    for (int i = 0; i < 8; ++i) {
      float lane = float(i);
      trails += s3Meteor(point, lane, vec2(0., 1.), seconds, .34);
    }
    return vec3(.77, .9, 1.) * trails * amount;
  }
`]
