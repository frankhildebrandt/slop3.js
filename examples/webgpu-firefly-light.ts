import { swarmGlowWgsl } from 'slop3.js/webgpu/firefly-light'

export const swarm = [swarmGlowWgsl({ grid: 40, range: 16 }), /* wgsl */ `
  fn meadowLight(world: vec3f, eye: vec3f, time: f32,
      amount: f32, habitat: texture_2d<f32>) -> vec3f {
    let normal = vec3f(0., 1., 0.);
    return swarmGlow(world, normal, eye, vec2f(-4.),
      time, amount, habitat);
  }
`]
