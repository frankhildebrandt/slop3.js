import { causticsGlsl } from 'slop3.js/webgl/caustics'

export const sunlight = [causticsGlsl, /* glsl */ `
  vec3 poolLight(vec2 point, float depth, float seconds, float sun) {
    float fade = s3CausticFade(1., depth, length(fwidth(point)));
    return s3CausticLight(point, seconds, 1., fade, sun);
  }
`]
