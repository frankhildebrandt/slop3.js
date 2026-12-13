import { waveParameters, type WaveSettings } from './swell.js'
export { swellSampler, type SwellState, type WaveSettings } from './swell.js'

/** Include phases for displacement. For filtered fragment normals append ripples and slope in that order. */
export function oceanWaves(options: WaveSettings = {}) {
  const { mainFrequency, crossFrequency, crossHeight, alongWind, acrossWind } = waveParameters(options)
  const phases = /* wgsl */ `
  fn seaHeading(p: vec2f, wind: vec2f, origin: vec2f) -> vec2f {
    return vec2f(dot(p, wind), dot(p, vec2f(-wind.y, wind.x))) + origin;
  }
  fn seaPhases(heading: vec2f, phase: vec2f) -> vec2f {
    return vec2f(heading.x * ${mainFrequency}, dot(heading, vec2f(${alongWind}, ${acrossWind})) * ${crossFrequency}) - phase;
  }
  fn seaCrest(angles: vec2f, cover: vec2f) -> f32 {
    return dot(sin(angles) * cover, vec2f(1., ${crossHeight})) / ${1 + crossHeight};
  }
`
  const ripples = /* wgsl */ `
  fn shortWave(p: vec2f, axis: vec2f, freq: f32, speed: f32, height: f32, time: f32) -> vec2f {
    let a = dot(p, axis) * freq + time * speed;
    return axis * (cos(a) * (1. - smoothstep(.75, 3.15, fwidth(a))) * height);
  }
  fn waterRings(p: vec2f, rate: f32, time: f32, rain: f32) -> vec2f {
    let cover = 1. - smoothstep(.3, 1.7, fwidth(p.x) + fwidth(p.y));
    if (cover == 0.) { return vec2f(0.); }
    let seed = fract(sin(dot(floor(p), vec2f(17.31, 51.18))) * 12364.93);
    let age = fract(time * (rate + .34 * seed) + seed * 17.3);
    let center = .26 + .48 * seed;
    let delta = fract(p) - vec2f(center, .88 - center);
    let radius = length(delta);
    let front = radius - age * .44;
    let ring = cos(front * 53.) * (1. - smoothstep(.012, .066, abs(front)));
    return delta / max(radius, .025) * ring * smoothstep(seed - .10, seed + .07, rain) * cover * (1. - age) * .072;
  }
`
  const slope = /* wgsl */ `
  fn waveSlope(p: vec2f, flow: vec2f, time: f32, wind: vec2f, phase: vec2f, offset: vec2f,
      swell: f32, chop: f32, rain: f32, detail: f32, exposure: f32) -> vec3f {
    let angles = seaPhases(seaHeading(p, wind, offset), phase);
    let cover = 1. - smoothstep(vec2f(.65), vec2f(2.8), fwidth(angles));
    let crossWind = wind * ${alongWind} + vec2f(-wind.y, wind.x) * ${acrossWind};
    let slope = wind * (cos(angles.x) * ${mainFrequency} * cover.x) + crossWind * (cos(angles.y) * ${crossFrequency * crossHeight} * cover.y);
    let drift = p - flow * time * .88;
    let point = drift + .36 * sin(vec2f(drift.y * .33 + drift.x * .08 + time * .22, drift.x * .27 - drift.y * .11 - time * .21));
    var ripple = shortWave(point, vec2f(.8, .6), 1.6, -1.38, .075, time)
      + shortWave(point, vec2f(-.4, .92), 2.9, -2.03, .047, time)
      + shortWave(point, vec2f(.94, -.34), 5.7, -2.51, .024, time)
      + shortWave(point, vec2f(-.71, -.71), 11.6, 3.2, .010, time);
    ripple *= mix(.38, .92, chop);
    ripple += shortWave(point, wind, 1.45, -2.6, (.068 + exposure * .17) * chop, time);
    if (rain > .05) {
      ripple += waterRings(p * 4., 2.3, time, rain);
      if (detail > 0.) { ripple += waterRings(p * 3.4 + 13.6, 1.64, time, rain); }
      if (detail > 1.) { ripple += waterRings(vec2f(-p.y, p.x) * 6.7 - 34.1, 2.6, time, rain) * .72; }
    }
    return vec3f(ripple + slope * (swell * exposure / ${1 + crossHeight}), seaCrest(angles, cover));
  }
`
  return { phases, ripples, slope }
}

/** Wind tears the crests into streaks. Include the phases source before this fragment function. */
export const whitecapsWgsl = /* wgsl */ `
  fn windCrests(p: vec2f, wind: vec2f, offset: vec2f, time: f32, crest: f32, depth: f32, ocean: f32, storm: f32,
      foaminess: f32, sea: f32) -> f32 {
    if (foaminess == 0.) { return 0.; }
    let heading = seaHeading(p, wind, offset);
    let detail = 1. - smoothstep(.35, 1.4, fwidth(heading.x) + fwidth(heading.y));
    if (detail == 0. || sea == 0.) { return 0.; }
    let ribbons = sin(heading.x * .84 + sin(heading.y * 1.16) * 1.2 - time * 1.2) * .28
      + sin(heading.y * 2.8 + heading.x * 1.4) * .21 + sin(heading.y * 6.3 + heading.x * .48 - time * 1.7) * storm * .09;
    let lace = sin(heading.y * 5.3 + cos(heading.x * 4.1) + time * 1.4);
    let streaks = smoothstep(-.11, .35, ribbons + lace * .11 * detail);
    let openSea = smoothstep(.37, .78, crest + ribbons * .37) * streaks * ocean;
    let surf = smoothstep(.25, 1.6, depth) * (1. - smoothstep(3., 7.8, depth));
    let shoreBreak = smoothstep(.09, .66, crest + ribbons * .38) * surf;
    return detail * (.86 * openSea + .67 * shoreBreak) * foaminess * sea;
  }
`
