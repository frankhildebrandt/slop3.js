/** Tint immersed surfaces and focus moving sunlight in the fragment stage. Depth is measured along world Y. */
export function causticsWgsl({ fadeEnd = 15 } = {}) {
  if (!Number.isFinite(fadeEnd) || Math.fround(fadeEnd) <= 1 || Math.fround(fadeEnd) === Infinity) {
    throw new RangeError('The fade must end deeper than one unit.')
  }
  return /* wgsl */ `
  fn underwaterLight(base: vec3f, p: vec3f, normalY: f32, surface: f32, strength: f32,
      submerged: f32, sun: vec3f, clock: f32) -> vec3f {
    if (submerged == 0.) { return base; }
    let depth = surface - p.y;
    let q = p.xz + sun.xz * depth * .65;
    let footprint = max(length(dpdx(q)), length(dpdy(q)));
    let tint = smoothstep(0., .25, depth);
    let fade = tint * (1. - smoothstep(1., ${Number.isInteger(fadeEnd) ? fadeEnd.toFixed(1) : fadeEnd}, depth)) * (1. - smoothstep(.10, .32, footprint));
    let t = clock * .64;
    let a = sin(dot(q, vec2f(2.9, 1.7)) + t + sin(q.y * 1.57 - t));
    let b = sin(dot(q, vec2f(-1.8, 3.4)) - t + sin(q.x * 1.31 + t * .63));
    let focus = 1. - smoothstep(.025, .24, abs(a + b * .59));
    let receive = mix(.28, 1., max(0., normalY));
    return base * mix(vec3f(1.), vec3f(.65, .92, .99), tint) + vec3f(.10, .20, .21) * focus * receive * fade * strength;
  }
`
}
