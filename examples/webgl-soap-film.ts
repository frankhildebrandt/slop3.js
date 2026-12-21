import { soapFilmGlsl } from 'slop3.js/webgl/soap-film'

/** A unit disk in view space supplies the visible hemisphere. Blend in linear light. */
export const bubble = [soapFilmGlsl, /* glsl */ `
  vec3 bubbleOver(vec3 background, vec2 p, float phase, float strength) {
    float radius = dot(p, p);
    if (radius > 1.) return background;
    vec3 normal = vec3(p, sqrt(max(0., 1. - radius)));
    vec4 film = s3SoapFilm(normal, vec3(0., 0., 1.), vec3(.09, .43, .81), phase);
    return mix(background, film.rgb, film.a * strength);
  }
`]
