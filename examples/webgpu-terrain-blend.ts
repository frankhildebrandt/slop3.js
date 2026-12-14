import { terrainBlendWgsl } from 'slop3.js/webgpu/terrain-blend'
import { tileTintWgsl } from 'slop3.js/webgpu/atlas-tiles'

const layout = { columns: 1, sectionSize: 5, base: 0 }

export const layers = [tileTintWgsl, terrainBlendWgsl(layout), /* wgsl */ `
  fn surveyBlend(color: vec3f, p: vec3f, eye: vec3f, radius: f32, pixel: vec2f,
      table: texture_2d<f32>, height: texture_2d<f32>, survey: texture_2d<f32>,
      edge: texture_2d<f32>, linear: sampler) -> vec3f {
    return groundColor(color, vec2f(.5), p, 1., pixel, 0., table, eye, radius,
      vec2f(-32.), vec2f(64.), 1., table, height, survey, edge, linear);
  }
`]
