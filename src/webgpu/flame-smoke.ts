/** Shared two-dimensional value noise for the fire and soot fragments. */
export const flameNoiseWgsl = /* wgsl */ `
  fn flameHash(p: vec2f) -> f32 {
    return fract(sin(dot(p, vec2f(127.1, 311.7))) * 43758.5453);
  }
  fn flameNoise(p: vec2f) -> f32 {
    let i = floor(p);
    let t = fract(p);
    let f = t * t * (vec2f(3.) - 2. * t);
    return mix(mix(flameHash(i), flameHash(i + vec2f(1., 0.)), f.x),
      mix(flameHash(i + vec2f(0., 1.)), flameHash(i + vec2f(1.)), f.x), f.y);
  }
`

/** Animate a flame in a unit UV rectangle, with the base at y = 0. Include flameNoiseWgsl. */
export const flameWgsl = /* wgsl */ `
  fn torchFlame(st: vec2f, time: f32, seed: f32) -> vec4f {
    let t = time + seed;
    let y = st.y;
    let n = flameNoise(vec2f(st.x * 4., y * 3. - t * 3.1)) * .6
      + flameNoise(vec2f(st.x * 9. + 3.7, y * 7. - t * 5.3)) * .4;
    let x = (st.x - .5) * 2. + (n - .5) * .55 * y + sin(t * 2.3 + y * 3.1) * .08 * y;
    let width = smoothstep(0., .16, y) * (1. - smoothstep(.12, .95, y + (n - .5) * .38));
    let body = 1. - smoothstep(width * .45, width + .02, abs(x));
    let core = 1. - smoothstep(0., max(width * .5, .0001), abs(x) + y * .42);
    let color = mix(vec3f(.95, .24, .04), vec3f(1., .66, .22), body);
    let alpha = body * (1. - smoothstep(.5, 1., y) * .5);
    return vec4f(mix(color, vec3f(1., .93, .72), core) * 1.7, alpha);
  }
`

/** Add a soft halo on a second, larger billboard. */
export const glowWgsl = /* wgsl */ `
  fn torchGlow(st: vec2f, time: f32, seed: f32) -> vec4f {
    let flicker = .86 + sin(time * 13. + seed) * .06 + sin(time * 7.3 + seed * 2.) * .08;
    let offset = st - vec2f(.5, .42);
    return vec4f(1., .55, .2, exp(-dot(offset, offset) * 16.) * .32 * flicker);
  }
`

/** Move a billboard corner through a rising smoke plume in view space. Age runs from zero to one. */
export const plumeWgsl = /* wgsl */ `
  fn plume(corner: vec2f, age: f32, seed: f32, wind: vec2f, modelView: mat4x4f) -> vec4f {
    let rise = 1. - exp(-age * 2.4);
    let carried = age * age * 74. + age * 9.;
    let sway = vec2f(sin(seed * 41. + age * 5.), cos(seed * 29. + age * 4.)) * age * 3.4;
    let drift = wind * carried + sway;
    let center = modelView * vec4f(drift.x, rise * 30. + age * 9., drift.y, 1.);
    let turn = seed * 6.2832 + age * (seed - .5) * 2.6;
    let spun = mat2x2f(cos(turn), sin(turn), -sin(turn), cos(turn)) * corner;
    return center + vec4f(spun * mix(2.1, 15., sqrt(age)), 0., 0.);
  }
`

/** Shade a rotating puff in local coordinates from −1 to 1. Include flameNoiseWgsl. */
export const sootWgsl = /* wgsl */ `
  fn soot(corner: vec2f, age: f32, seed: f32, time: f32, light: f32) -> vec4f {
    let p = corner * 1.7 + vec2f(seed * 19.);
    let billow = flameNoise(p + vec2f(time * .11)) * .62 + flameNoise(p * 2.3 - vec2f(time * .17)) * .38;
    let edge = length(corner) + (billow - .5) * .62;
    let body = 1. - smoothstep(.36, 1., edge);
    let life = smoothstep(0., .05, age) * (1. - smoothstep(.5, 1., age));
    let color = mix(vec3f(.055, .05, .048), vec3f(.44, .43, .42), smoothstep(0., .8, age));
    let lit = .55 + .45 * smoothstep(-.6, .7, corner.y + (billow - .5));
    return vec4f(color * lit * light, body * life * mix(.8, .3, age));
  }
`
