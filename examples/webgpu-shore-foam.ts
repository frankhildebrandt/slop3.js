import { shoreFoamWgsl, fallStreakWgsl } from 'slop3.js/webgpu/shore-foam'

export const surf = [shoreFoamWgsl, fallStreakWgsl, /* wgsl */ `
  fn whitewater(p: vec3f, time: f32, depth: f32, flow: f32) -> f32 {
    let drift = p.xz - vec2f(0., .45) * time;
    let jet = fallStreak(drift, p.y, time) * flow;
    return shoreFoam(drift, time, depth, 1., flow, jet);
  }
`]
