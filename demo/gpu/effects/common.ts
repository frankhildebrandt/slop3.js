/** A shared full-screen triangle. Coordinates at the fragment stage start at the top left. */
export const common = /* wgsl */ `
  diagnostic(off, derivative_uniformity);
  struct Controls {
    size: vec2f, time: f32, travel: f32,
    look: vec2f, focus: f32, pad: f32, knobs: vec4f, past: vec4f
  }
  @group(0) @binding(0) var<uniform> u: Controls;

  @vertex fn vertex(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f {
    let p = vec2f(f32((i << 1u) & 2u), f32(i & 2u));
    return vec4f(p * 2. - 1., 0., 1.);
  }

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

/** Upload one material tile or a noise volume. Ownership passes to the caller. */
export function sampleTexture(device: GPUDevice, pixels: Uint8Array<ArrayBuffer>, size: number, volume = false) {
  const extent = { width: size, height: size, depthOrArrayLayers: volume ? size : 1 }
  const texture = device.createTexture({
    size: extent, dimension: volume ? '3d' : '2d', format: volume ? 'r8unorm' : 'rgba8unorm',
    usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST,
  })
  device.queue.writeTexture({ texture }, pixels, { bytesPerRow: size * (volume ? 1 : 4), rowsPerImage: size }, extent)
  return texture
}
