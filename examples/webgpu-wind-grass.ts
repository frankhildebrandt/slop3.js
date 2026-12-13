import { bladeWgsl } from 'slop3.js/webgpu/wind-grass'

export const grass = [bladeWgsl(40), /* wgsl */ `
  fn grassTip(root: vec3f, shape: vec3f, eye: vec3f,
      wind: vec2f, time: f32, roof: texture_2d<f32>) -> vec3f {
    let tip = blade(vec3f(0., 1., 0.), root, shape, eye,
      wind, time, 22., 0., vec2f(-20.), roof);
    return root + tip.xyz;
  }
`]
