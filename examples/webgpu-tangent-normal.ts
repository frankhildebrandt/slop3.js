import { tangentNormalWgsl } from 'slop3.js/webgpu/tangent-normal'

export const relief = [tangentNormalWgsl, /* wgsl */ `
  fn terrainNormal(p: vec3f, n: vec3f, uv: vec2f, slopes: vec2f, view: mat4x4f) -> vec3f {
    let normal = (view * vec4f(n, 0.)).xyz;
    return tangentNormal((view * vec4f(p, 1.)).xyz, normal, uv, slopes, view, n, 0.);
  }
`]
