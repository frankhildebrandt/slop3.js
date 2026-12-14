import { filmGrainGlsl } from 'slop3.js/webgl/film-grain'

export const grain = [filmGrainGlsl, /* glsl */ `
  vec3 grainPrint(vec3 color, float seconds, float amount) {
    vec3 film = s3FilmGrain(color, gl_FragCoord.xy, seconds, .16 * amount);
    return clamp(film, 0., 1.);
  }
`]
