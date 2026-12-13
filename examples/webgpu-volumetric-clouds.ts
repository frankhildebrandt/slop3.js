import { cloudNoise, cloudDensityWgsl, cloudMarchWgsl } from 'slop3.js/webgpu/volumetric-clouds'

// A seeded repeatable field. Upload as a single 64³ r8unorm texture.
export function cloudVolume(seed: number) {
  return cloudNoise(() => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 2 ** 32
  })
}

export const clouds = [cloudDensityWgsl, cloudMarchWgsl({ discardEmpty: false }), /* wgsl */ `
  fn cloudLayer(ray: vec3f, pixel: vec2f, sun: vec3f, seconds: f32,
      cover: f32, field: texture_3d<f32>, linear: sampler) -> vec4f {
    let identity = mat4x4f(vec4f(1,0,0,0), vec4f(0,1,0,0),
      vec4f(0,0,1,0), vec4f(0,0,0,1));
    let cloud = cloudMarch(vec3f(0.), ray, pixel, identity,
      vec3f(0., 190., 0.), vec3f(3200., 92., 3200.), vec2f(1., 0.), false,
      vec2f(seconds * 4., 0.), vec2f(0.), 2.4, cover, .54, 32.,
      field, linear, sun, .86, 1., 1., 0., 0., .04, vec3f(.86, .63, .39));
    return vec4f(cloud[0], cloud[1].x);
  }
`]
