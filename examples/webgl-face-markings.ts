import { markingsGlsl } from 'slop3.js/webgl/face-markings'

export const markings = [markingsGlsl, /* glsl */ `
  vec3 paintMask(vec3 enamel, vec3 ink, vec2 point, int pattern) {
    return mix(enamel, ink, s3FaceMarking(point, pattern));
  }
`]
