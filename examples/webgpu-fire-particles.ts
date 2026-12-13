import { fireMotionWgsl, fireColorWgsl } from 'slop3.js/webgpu/fire-particles'

export const sparks = [fireMotionWgsl, /* wgsl */ `
  fn cinder(seed: f32, heading: f32, time: f32) -> mat3x3f {
    return fireMotion(vec4f(seed, heading, 2., 0.), time);
  }
`]

// Pass cinder()[1] to fireColor in the fragment stage.
export const sparkFragment = fireColorWgsl
