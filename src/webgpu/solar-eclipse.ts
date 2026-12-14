/** Occlude a linear solar disc and add a soft corona in unit direction space. */
export const eclipseWgsl = /* wgsl */ `
  fn eclipse(color: vec3f, ray: vec3f, sun: vec3f, strength: f32) -> vec3f {
    if (strength <= 0. || dot(ray, sun) <= .993) { return color; }
    let radius = distance(ray, sun);
    let rim = exp(-abs(radius - .026) * 150.);
    let disk = 1. - smoothstep(.023, .026, radius);
    let edge = 1. - smoothstep(.075, .118, radius);
    let corona = vec3f(1.08, 1.31, 1.19) * (rim * 2. + exp(-radius * 31.) * .34) * (1. - disk) * edge;
    return mix(color, color * (1. - .94 * disk) + corona, strength);
  }
`
