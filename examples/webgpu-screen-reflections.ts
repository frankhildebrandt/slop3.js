import { mirrorRayWgsl } from 'slop3.js/webgpu/screen-reflections'

export const reflection = [mirrorRayWgsl, /* wgsl */ `
  fn reflected(rgb: vec3f, p: vec3f, camera: mat4x4f, proj: mat4x4f,
      inv: mat4x4f, wet: f32, image: texture_2d<f32>,
      depth: texture_depth_2d) -> vec3f {
    let hit = mirrorRay(p, camera, proj, inv, wet, image, depth);
    return mix(rgb, hit.rgb, hit.a);
  }
`]
