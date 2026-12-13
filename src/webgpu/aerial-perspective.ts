import { level } from './field-layout.js'

/** Evaluate distance transmission with altitude fog and wind-driven rain curtains, in metres. */
export function aerialTransmissionWgsl(waterline = 0) {
  const low = waterline + 10, high = waterline + 87
  if (Math.fround(low) >= Math.fround(high)) throw new RangeError('The altitude range must be distinct in f32.')
  return /* wgsl */ `
  fn aerialTransmission(eye: vec3f, world: vec3f, limits: vec2f, drift: vec2f, detail: f32, rain: f32,
      mist: f32, submerged: bool) -> f32 {
    let offset = world - eye;
    let travel = length(offset);
    var light = 1. - smoothstep(limits.x, limits.y, travel);
    if (submerged || light <= 0.) { return light; }
    if (detail > 0. && rain > .01) {
      let curtain = 1. - exp(-max(0., travel - 3.) * .022 * rain);
      let density = .85 + .15 * sin(offset.x * .076 + offset.z * .038 + drift.x + drift.y);
      light *= 1. - curtain * density * (.42 + detail * .11);
    }
    if (mist <= .01 || travel < 18.) { return light; }
    let bank = eye + offset * min(.54, 96. / travel);
    let altitude = vec2f(1.) - smoothstep(vec2f(${level(low)}), vec2f(${level(high)}), vec2f(bank.y, world.y));
    let p = bank.xz * .022 - drift;
    let shape = .72 + .28 * sin(p.x + .61 * sin(p.y)) * cos(p.y);
    var veil = mist * shape * max(altitude.x, altitude.y * .48) * smoothstep(18., 104., travel);
    if (detail > 0.) {
      let bank2 = .5 + .5 * sin(p.x * 1.73 - p.y * .8 + .91 * sin(p.y * 1.6));
      let layer = exp(-max(0., bank.y - ${level(waterline)}) * .021);
      veil += (1. - veil) * mist * layer * bank2 * smoothstep(20., 130., travel) * (.22 + .095 * detail);
    }
    return light * (1. - veil);
  }
`
}
