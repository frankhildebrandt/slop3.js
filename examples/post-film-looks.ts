import { filmLookShader, type FilmLook } from 'slop3.js/post/film-looks'

export function emulsion(look: FilmLook) {
  return `${filmLookShader(look)}
    vec3 grade(vec3 source, float amount) {
      return mix(source, filmLook(source), amount);
    }`
}
