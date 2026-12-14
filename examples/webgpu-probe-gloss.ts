import { probeGlossWgsl } from 'slop3.js/webgpu/probe-gloss'

export const reflections = [probeGlossWgsl, /* wgsl */ `
  fn enamel(eye: vec3f, normal: vec3f, amount: f32, sky: texture_cube<f32>, linear: sampler) -> vec3f {
    let roughness = mix(.72, .12, amount);
    let levels = f32(textureNumLevels(sky) - 1u);
    return probeGloss(eye, normal, roughness, amount, sky, linear, 0., levels, 1.);
  }
`]
