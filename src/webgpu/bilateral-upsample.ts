/** Reconstruct indirect RGB and attenuation across compatible depths, then apply them to the full-resolution image. */
export const combineLightWgsl = /* wgsl */ `
  fn combineLight(scene: texture_2d<f32>, light: texture_2d<f32>, z: texture_depth_2d, at: vec2f, range: vec2f) -> vec3f {
    let size = vec2f(textureDimensions(scene));
    let grid = vec2f(textureDimensions(light));
    let base = textureLoad(scene, vec2i(at * size), 0).rgb;
    let depth = textureLoad(z, vec2i(at * size), 0);
    if (depth >= 1.0) { return base; }
    let tolerance = max(0.000002, 0.017 * (1.0 - depth + range.x / range.y));
    var total = vec4f(0);
    var weight = 0.0;
    for (var y = -1; y <= 1; y++) {
      for (var x = -1; x <= 1; x++) {
        let q = vec2i(at * grid) + vec2i(x, y);
        if (any(q < vec2i(0)) || any(q >= vec2i(grid))) { continue; }
        let p = vec2f(q) + 0.5;
        let d = textureLoad(z, vec2i(p / grid * size), 0);
        let offset = p - at * grid;
        let w = exp(-0.7 * dot(offset, offset) - abs(d - depth) / tolerance);
        total += textureLoad(light, q, 0) * w;
        weight += w;
      }
    }
    if (weight < 0.01) { return base; }
    let illumination = total / weight;
    return base * illumination.a + illumination.rgb * (0.1 + min(base, vec3f(1)));
  }`
