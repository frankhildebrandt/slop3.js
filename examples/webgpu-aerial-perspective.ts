import { aerialTransmissionWgsl } from 'slop3.js/webgpu/aerial-perspective'

export const atmosphere = [aerialTransmissionWgsl(0), /* wgsl */ `
  fn veil(eye: vec3f, world: vec3f, wind: vec2f,
      haze: f32) -> f32 {
    return aerialTransmission(eye, world, vec2f(55., 520.),
      wind, 2., 0., haze, false);
  }
`]
