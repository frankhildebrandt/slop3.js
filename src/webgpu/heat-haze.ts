/**
 * Return refracted UVs for hot, opaque HDR emitters below the current pixel.
 * In 'inline' mode update var p using scene, linearSampler, z, at, size and clock in the calling function.
 */
export function heatHazeWgsl(form: 'function' | 'inline' = 'function') {
  const step = /* wgsl */ `
    var hot = 0.0;
    for (var i = 1; i <= 10; i++) {
      let below = at + vec2f(0, f32(i) * 0.011);
      let fire = textureSampleLevel(scene, linearSampler, below, 0.0).rgb${form === 'inline' ? '' : ' * radianceScale'};
      if (below.y < 1.0 && textureLoad(z, vec2i(below * size), 0) < 1.0) {
        let warmth = (fire.r - 1.6 * fire.b) / max(0.001, fire.r);
        hot += smoothstep(1.6, 4.0, fire.r) * smoothstep(0.55, 0.85, warmth) * (1.0 - f32(i) / 11.0);
      }
    }
    let q = at * vec2f(size.x / size.y, 1);
    p += vec2f(sin(q.y * 48.0 + clock * 7.0 + sin(q.x * 23.0 + clock * 1.9) * 1.5),
      cos(q.x * 39.0 - q.y * 17.0 - clock * 5.0)) * 0.0012 * saturate(hot * 0.45);`
  if (form === 'inline') return step
  return /* wgsl */ `
  fn heatHaze(scene: texture_2d<f32>, linearSampler: sampler, z: texture_depth_2d, at: vec2f, clock: f32) -> vec2f {
    return heatHazeScaled(scene, linearSampler, z, at, clock, 1.0);
  }

  fn heatHazeScaled(scene: texture_2d<f32>, linearSampler: sampler, z: texture_depth_2d,
      at: vec2f, clock: f32, radianceScale: f32) -> vec2f {
    let size = vec2f(textureDimensions(scene));
    var p = at;${step}
    return p;
  }
`
}
