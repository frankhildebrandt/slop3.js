import { analogFilmWgsl, tealOrangeWgsl, bleachBypassWgsl, nordicFilmWgsl } from 'slop3.js/webgpu/film-stock'

export const stocks = [analogFilmWgsl, tealOrangeWgsl, bleachBypassWgsl, nordicFilmWgsl, /* wgsl */ `
  fn printFilm(color: vec3f, stock: f32) -> vec3f {
    let warm = mix(bleachBypass(color), analogFilm(color), smoothstep(0., .33, stock));
    let cool = mix(tealOrange(color), nordicFilm(color), smoothstep(.66, 1., stock));
    return mix(warm, cool, smoothstep(.33, .66, stock));
  }
`]
