import { weatherParticleWgsl, weatherShapeWgsl } from 'slop3.js/webgpu/weather-particles'

export const particles = weatherParticleWgsl({
  grid: 40, range: 16, waterline: 0,
})

export const petals = [weatherShapeWgsl, /* wgsl */ `
  fn petal(uv: vec2f, data: vec3f, seed: vec3f,
      time: f32) -> vec4f {
    return weatherShape(uv, data, seed, 7., time,
      2., 0., 0., vec3f(1.), 0.);
  }
`]
