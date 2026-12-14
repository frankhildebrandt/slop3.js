import { skyVeilsWgsl, skyNoiseWgsl, skyCellsWgsl } from 'slop3.js/webgpu/sky-veils'

export const ribbons = [skyNoiseWgsl, skyCellsWgsl, skyVeilsWgsl, /* wgsl */ `
  fn driftingVeils(ray: vec3f, time: f32, amount: f32) -> vec3f {
    let point = ray.xz / (1. + abs(ray.y));
    let heading = normalize(vec2f(.55, 1.));
    let high = skyVeil(ray, point, heading, 1, time, .37, 1.);
    let low = skyVeil(ray, point, heading, 4, time, .19, 1.);
    return (high + low) * amount * smoothstep(0., .12, ray.y);
  }
`]
