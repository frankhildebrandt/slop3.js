import { aerialPerspectiveGlsl } from 'slop3.js/webgl/aerial-perspective'

export const valleyFog = [aerialPerspectiveGlsl, /* glsl */ `
  float valleyMist(vec3 eye, vec3 world, float seconds, float mist) {
    vec3 offset = world - eye;
    float haze = smoothstep(75., 280., length(offset));
    return s3AerialFog(eye, offset, haze, vec2(.08, .04) * seconds, 2., 0., mist, 0.);
  }
`]
