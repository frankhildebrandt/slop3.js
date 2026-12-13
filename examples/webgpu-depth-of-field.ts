import { depthOfFieldWgsl } from 'slop3.js/webgpu/depth-of-field'

export const lens = [depthOfFieldWgsl('cinematic'), /* wgsl */ `
  fn focus(uv: vec2f, rgb: vec3f, image: texture_2d<f32>,
      depth: texture_depth_2d, linear: sampler,
      aperture: f32) -> vec3f {
    let pixel = vec2i(uv * vec2f(textureDimensions(image)));
    let z = textureLoad(depth, pixel, 0);
    return depthOfField(image, linear, depth, uv, z,
      vec2f(.1, 100.), rgb, aperture);
  }
`]
