import { pointLightsWgsl } from 'slop3.js/webgpu/point-lights'

export const lamps = [/* wgsl */ `
  @group(0) @binding(1) var<uniform> lights: array<vec4f, 7>;
`, pointLightsWgsl('lights'), /* wgsl */ `
  fn facets(p: vec3f, n: vec3f) -> vec4f {
    let direct = pointLights(p, n, 3, 1.65);
    let halo = proximityGlow(p, 6, 1, 8.);
    return vec4f(direct.rgb + vec3f(.27, .5, 1.) * halo, direct.a);
  }
`]
