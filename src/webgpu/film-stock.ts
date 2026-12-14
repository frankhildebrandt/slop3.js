export const analogFilmWgsl = /* wgsl */ `
  fn analogFilm(color: vec3f) -> vec3f {
    let weights = vec3f(.2126, .7152, .0722);
    let light = dot(color, weights);
    let warm = mix(vec3f(light), color, .9) + mix(vec3f(.025, .018, 0.), vec3f(.03, .012, -.02), light);
    return mix(warm, warm * warm * (warm * -2. + 3.), .35) * vec3f(1.02, 1., .95) + .015;
  }
`

export const tealOrangeWgsl = /* wgsl */ `
  fn tealOrange(color: vec3f) -> vec3f {
    let weights = vec3f(.2126, .7152, .0722);
    let light = dot(color, weights);
    let shadow = mix(color, vec3f(0., .32, .38) * (light * 1.6 + .05), (1. - light) * .32);
    let split = mix(shadow, vec3f(1., .62, .32) * (light * 1.2 + .08), light * .26);
    return mix(vec3f(dot(split, weights)), split, 1.12);
  }
`

export const bleachBypassWgsl = /* wgsl */ `
  fn bleachBypass(color: vec3f) -> vec3f {
    let weights = vec3f(.2126, .7152, .0722);
    let light = dot(color, weights);
    let overlay = select(1. - (1. - color) * 2. * (1. - light), color * 2. * light, light < .5);
    return mix(color, mix(vec3f(light), overlay, .55), .65);
  }
`

export const nordicFilmWgsl = /* wgsl */ `
  fn nordicFilm(color: vec3f) -> vec3f {
    let weights = vec3f(.2126, .7152, .0722);
    let light = dot(color, weights);
    return mix(vec3f(light), color, .72) * vec3f(.93, .99, 1.07) * vec3f(.95) + vec3f(.03, .04, .06) * vec3f(1. - light);
  }
`
