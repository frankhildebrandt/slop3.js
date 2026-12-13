export { skyNoiseWgsl } from './sky-noise.js'

/** Layer antialiased star cells, shooting stars and a dusty galactic band. Include skyNoiseWgsl first. */
export const starfieldWgsl = /* wgsl */ `
  fn skyStars(p: vec2f, threshold: f32) -> f32 {
    let cell = floor(p);
    let offset = vec2f(skyHash(cell + vec2f(17.5)), skyHash(cell - vec2f(41.))) * .5 + vec2f(.25);
    return smoothstep(threshold, 1., skyHash(cell)) * (1. - smoothstep(.012, .19, length(fract(p) - offset)));
  }
  fn meteor(p: vec2f, lane: f32, heading: vec2f, time: f32, variant: f32) -> f32 {
    let tick = time * (.22 + lane * .027) + lane * .37 + variant;
    let age = fract(tick);
    let seed = vec2f(floor(tick), lane * 13.17 + variant * 51.1);
    let origin = (vec2f(skyHash(seed), skyHash(seed + vec2f(31.2, 67.4))) - vec2f(.5)) * 1.38;
    let travel = normalize(vec2f(-heading.y + lane * .29, heading.x - .48));
    let delta = p - origin - travel * age * .8;
    let along = dot(delta, travel);
    let across = abs(dot(delta, vec2f(-travel.y, travel.x)));
    let wake = smoothstep(-.12, -.012, along) * (1. - smoothstep(0., .009, along));
    return (exp(-across * 820.) + exp(-across * 240.) * .16) * wake
      * smoothstep(.01, .055, age) * (1. - smoothstep(.13, .42, age));
  }

  fn starField(point: vec2f, detail: f32) -> f32 {
    var field = skyStars(point * 164., .984) + skyStars(point * 319. + vec2f(43.7), .953) * .36;
    if (detail > 1.) {
      let coverage = 1. - smoothstep(.25, .9, length(fwidth(point)) * 497.);
      field += skyStars(point * 497. - vec2f(23.9), .977) * .28 * coverage;
    }
    return field;
  }
  fn galaxy(ray: vec3f, point: vec2f, side: f32, variant: f32, detail: f32) -> vec3f {
    let arm = exp(-pow(abs(ray.y * .49 - side * .86) * 7.2, 1.7));
    let dust = skyCloud(point * 18. + vec2f(variant * 80.), detail);
    let sparkle = skyStars(point * 273. + vec2f(variant * 164.), .88);
    return arm * (vec3f(.12, .086, .22) * mix(.31, 1.1, smoothstep(.28, .76, dust)) + vec3f(.74, .77, 1.15) * sparkle);
  }
`
