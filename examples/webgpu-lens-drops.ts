import { lensDropsWgsl } from 'slop3.js/webgpu/lens-drops'

export const rain = [lensDropsWgsl, /* wgsl */ `
  fn wetGlass(uv: vec2f, aspect: f32, time: f32, rain: f32) -> vec3f {
    let grid = uv * vec2f(aspect, 1.) * 13.;
    let heavy = lensDrops(grid, time * .26, rain);
    let fine = lensDrops(grid * 2.35 + 7.1, time * .13, rain * .68);
    return heavy + fine * .48;
  }
`]
