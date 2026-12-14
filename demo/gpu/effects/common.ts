import type { ImageSource } from './stage.js'

/** Share the same full-screen triangle with the translated fragment passes. */
export const fullscreenVertex = /* wgsl */ `
  @vertex fn vertex(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f {
    let p = vec2f(f32((i << 1u) & 2u), f32(i & 2u));
    return vec4f(p * 2. - 1., 0., 1.);
  }
`

export const common = /* wgsl */ `
  diagnostic(off, derivative_uniformity);
  struct Controls {
    size: vec2f, time: f32, travel: f32,
    look: vec2f, focus: f32, radianceScale: f32, knobs: vec4f, past: vec4f
  }
  @group(0) @binding(0) var<uniform> u: Controls;

  ${fullscreenVertex}

  fn screen(pixel: vec2f) -> vec2f {
    return (pixel - u.size * .5) / u.size.y * vec2f(1., -1.);
  }

  fn hash(p: vec2f) -> f32 {
    var q = fract(vec3f(p.xyx) * vec3f(.1031, .1030, .0973));
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }

  fn finish(rgb: vec3f, pixel: vec2f) -> vec4f {
    let uv = pixel / u.size - .5;
    let vignette = 1. - .65 * dot(uv, uv);
    let grain = (hash(pixel) - .5) / 112.;
    return vec4f(saturate(rgb * vignette + grain), 1.);
  }

  fn film(col: vec3f) -> vec3f {
    let c = max(col, vec3f(0.));
    return sqrt(saturate(c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14)));
  }
`

/** Describe a single packed tile or a scalar volume without opening a graphics context. */
export function sampleTexture(pixels: Uint8Array<ArrayBuffer>, size: number, volume = false): ImageSource {
  return { size, format: volume ? 'r8unorm' : 'rgba8unorm', depth: volume ? size : 1, levels: [pixels] }
}
