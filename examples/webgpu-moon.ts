import { moonWgsl, skyNoiseWgsl } from 'slop3.js/webgpu/moon'

// Phase runs from a new moon at 0 to a full moon at π.
export const moon = [skyNoiseWgsl, moonWgsl, /* wgsl */ `
  fn moonDisc(ray: vec3f, direction: vec3f, size: f32, phase: f32) -> vec3f {
    return moonLight(ray, normalize(direction), size, phase, .14, 0., 2.);
  }
`]
