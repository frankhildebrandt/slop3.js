import { auroraWgsl, skyNoiseWgsl } from 'slop3.js/webgpu/aurora'

// Include the shared sky noise only once when combining libraries.
export const curtains = [skyNoiseWgsl, auroraWgsl, /* wgsl */ `
  fn polarLight(ray: vec3f, seconds: f32, violet: f32) -> vec3f {
    let heading = normalize(vec2f(-.23, 1.));
    return aurora(ray, heading, violet, seconds, .63, 2.);
  }
`]
