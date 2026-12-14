import { analogFilmGlsl, tealOrangeGlsl, bleachBypassGlsl, nordicFilmGlsl } from 'slop3.js/webgl/film-stock'

export const stock = [analogFilmGlsl, tealOrangeGlsl, bleachBypassGlsl, nordicFilmGlsl, /* glsl */ `
  vec3 filmLook(vec3 color, float dial) {
    float t = dial * 3.;
    if (t < 1.) return mix(s3NordicFilm(color), s3AnalogFilm(color), t);
    if (t < 2.) return mix(s3AnalogFilm(color), s3TealOrange(color), t - 1.);
    return mix(s3TealOrange(color), s3BleachBypass(color), t - 2.);
  }
`]
