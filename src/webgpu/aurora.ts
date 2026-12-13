export { skyNoiseWgsl } from './sky-noise.js'

/** Animate folded curtains toward a unit XZ heading. Violet mixes the green and purple palettes. */
export const auroraWgsl = /* wgsl */ `
  fn ribbon(bearing: f32, height: f32, layer: f32, violet: f32, time: f32, variant: f32, detail: f32) -> vec3f {
    let fold = sin(bearing * (5. + variant * 4.) + time * .19 + layer) + .31 * sin(bearing * 16.8 - time * .36);
    let h = height - (.14 + layer * .073 + fold * .038 + sin(bearing * 2.) * .049);
    let veil = smoothstep(-.017, .022, h) * exp(-max(0., h) * 7.6);
    var pleats = skyNoise(vec2f(bearing * 103. + sin(h * 10. + layer), time * .14 + layer));
    if (detail > 0.) { pleats *= .68 + skyNoise(vec2f(bearing * 263. + fold * 4. + h * 6., time * .19 + layer * 2.)) * .64; }
    let arc = 1. - smoothstep(.56, 1.23, abs(bearing + layer * .16));
    let base = mix(vec3f(.04, .78, .38), vec3f(.21, .26, .92), violet);
    let edge = mix(vec3f(.27, .11, .63), vec3f(.82, .14, .49), violet);
    return mix(base, edge, smoothstep(.025, .19, h)) * veil * arc * (.09 + pleats * pleats * .58);
  }
  fn aurora(ray: vec3f, heading: vec2f, violet: f32, time: f32, variant: f32, detail: f32) -> vec3f {
    let forward = dot(ray.xz, heading);
    let side = dot(ray.xz, vec2f(-heading.y, heading.x));
    let bearing = atan2(side, max(.001, forward));
    var arcs = ribbon(bearing, ray.y, 0., violet, time, variant, detail)
      + ribbon(bearing, ray.y, 1.8, violet, time, variant, detail) * .54;
    if (detail > 1.) { arcs += ribbon(bearing + .10, ray.y, 2.8, 1. - violet * .6, time, variant, detail) * .29; }
    return arcs * smoothstep(.035, .53, forward);
  }
`
