import { oceanGridWgsl, swellVisibility } from 'slop3.js/webgpu/ocean-grid'
import { oceanWaves } from 'slop3.js/webgpu/ocean-waves'
import { coastDepthWgsl } from 'slop3.js/webgpu/coast-depth'

const fade = { near: [0, 2], far: [40, 64] } as const
export const visibleSwell = (distance: number) => swellVisibility(distance, fade)

export const oceanPlane = [coastDepthWgsl(12), oceanWaves().phases, oceanGridWgsl(48, fade), /* wgsl */ `
  fn waveVertex(pos: vec3f, model: mat4x4f, eye: vec3f, wind: vec2f, phase: vec2f,
      offset: vec2f, height: f32, chart: texture_2d<f32>, linear: sampler) -> vec3f {
    let p = displaceWater(pos, model, eye, -12., 1., wind, phase, offset, height,
      vec2f(0.), vec2f(0.), 0., vec2f(-32.), vec2f(64.), vec2f(1.), 1., chart, linear);
    return (model * vec4f(p, 1.)).xyz;
  }
`]
