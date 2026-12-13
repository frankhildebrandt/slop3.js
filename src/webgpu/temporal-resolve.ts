/** Reproject history and clip moving pixels to the current 3×3 color range before accumulation. */
export const temporalWgsl = /* wgsl */ `
  fn temporal(scene: texture_2d<f32>, history: texture_2d<f32>, linearSampler: sampler, at: vec2f, depth: f32,
    reprojection: mat4x4f, valid: f32) -> vec3f {
    let size = vec2f(textureDimensions(scene));
    let current = textureLoad(scene, vec2i(at * size), 0).rgb;
    let clip = reprojection * vec4f(at * vec2f(2,-2) + vec2f(-1,1), depth, 1);
    if (valid < 0.5 || clip.w < 0.0001) { return current; }
    let previous = clip.xy / clip.w * vec2f(0.5,-0.5) + 0.5;
    if (any(previous < vec2f(0)) || any(previous >= vec2f(1))) { return current; }
    var sum = vec3f(0);
    var squares = vec3f(0);
    for (var y = -1; y <= 1; y++) {
      for (var x = -1; x <= 1; x++) {
        let neighbor = textureSampleLevel(scene, linearSampler, at + vec2f(f32(x),f32(y)) / size, 0.0).rgb;
        sum += neighbor;
        squares += neighbor * neighbor;
      }
    }
    let mean = sum / 9.0;
    let spread = sqrt(max(squares / 9.0 - mean * mean, vec3f(0))) * 1.1;
    let old = clamp(textureSampleLevel(history, linearSampler, previous, 0.0).rgb, mean - spread, mean + spread);
    let blend = mix(0.08, 0.25, saturate(length((previous - at) * size) / 12.0));
    return mix(old, current, blend);
  }`
