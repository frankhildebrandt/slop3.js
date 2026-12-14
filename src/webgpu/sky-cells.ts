/** Sparse, jittered points. Include skyNoiseWgsl first. */
export const skyCellsWgsl = /* wgsl */ `
  fn skyStars(p: vec2f, threshold: f32) -> f32 {
    let cell = floor(p);
    let offset = vec2f(skyHash(cell + vec2f(17.5)), skyHash(cell - vec2f(41.))) * .5 + vec2f(.25);
    return smoothstep(threshold, 1., skyHash(cell)) * (1. - smoothstep(.012, .19, length(fract(p) - offset)));
  }
`
