export const lensDropsWgsl = /* wgsl */ `
  fn lensDrops(grid: vec2f, clock: f32, rain: f32) -> vec3f {
    let cell = floor(grid);
    let key = vec2f(127.1, 311.7);
    let seed = fract(sin(dot(cell, key)) * 43758.5453);
    if (rain <= .01 || seed >= rain * .9 + .05) { return vec3f(0.); }
    let slide = smoothstep(.35, 1., fract(clock * (seed + .4) + seed * 7.));
    let across = fract(sin(dot(cell + 3.1, key)) * 43758.5453);
    let delta = fract(grid) - .5 - vec2f((across - .5) * .6, slide * .8 - .35);
    let offset = delta * vec2f(1., slide * .6 + 1.);
    let radius = mix(.13, .2, fract(sin(dot(cell + 9.4, key)) * 43758.5453));
    let drop = 1. - smoothstep(radius * .55, radius, length(offset));
    let trail = (1. - smoothstep(0., .05, abs(delta.x))) * smoothstep(-.5, 0., delta.y) * slide * .35;
    return vec3f(offset * drop * 1.8, max(drop, select(0., trail, delta.y < 0.)));
  }
`
