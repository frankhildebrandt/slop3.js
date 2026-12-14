export const shoreFoamWgsl = /* wgsl */ `
  fn shoreFoam(drift: vec2f, time: f32, column: f32, sea: f32, flow: f32, crests: f32) -> f32 {
    let surf = smoothstep(.25, .75, column) * (1. - smoothstep(1.3, 3.1, column)) * sea;
    let froth = surf * .34 + max(flow, 0.);
    if (froth <= 0.) { return saturate(crests); }
    let lace = sin(dot(drift, vec2f(5.9, 7.4)) + sin(dot(drift, vec2f(8.4, -6.2))) * .52 - time * 1.95);
    return saturate(crests + smoothstep(.67, .96, lace) * froth);
  }
`

export const fallStreakWgsl = /* wgsl */ `
  fn fallStreak(drift: vec2f, height: f32, time: f32) -> f32 {
    let tumble = height * 4.8 + time * 12.;
    let ribbon = sin(dot(drift, vec2f(26.2, 35.8)) + sin(tumble) * .46);
    return pow(max(ribbon, 0.), 4.);
  }
`
