import { level } from './field-layout.js'

/** Trace the sun through little-endian RG8 height samples relative to the given base. */
export function terrainVisibilityWgsl(base = 0) {
  return /* wgsl */ `
  fn terrainVisibility(point: vec3f, sun: vec3f, amount: f32, peak: f32, corner: vec2f, size: vec2f,
      spacing: f32, heights: texture_2d<f32>, linear: sampler) -> f32 {
    let origin = point.xz - corner;
    if (amount <= 0. || point.y > peak || any(origin < vec2f(0.)) || any(origin > size)) { return 1.; }
    let pixels = vec2f(textureDimensions(heights));
    let weights = vec2f(255., 65280.);
    let h = dot(textureSampleLevel(heights, linear, (origin / spacing + .5) / pixels, 0.).rg, weights) + (${level(base)});
    if (point.y < h - max(3., spacing * .7)) { return 1.; }
    let ray = sun / max(length(sun.xz), .001);
    let base = max(h, point.y) + .7;
    let stride = max(4., spacing);
    var travel = stride * 1.5;
    var shadow = 0.;
    for (var i = 0; i < 36; i++) {
      let offset = origin + ray.xz * travel;
      let y = base + travel * ray.y;
      if (travel >= 680. || y > peak || any(offset < vec2f(0.)) || any(offset > size)) { break; }
      let uv = (offset / spacing + .5) / pixels;
      let height = dot(textureSampleLevel(heights, linear, uv, 0.).rg, weights) + (${level(base)});
      let cover = smoothstep(0., max(2., travel * .018), height - y);
      shadow = max(shadow, cover * (1. - smoothstep(490., 680., travel)));
      if (shadow >= .999) { break; }
      travel += max(stride, travel * .16);
    }
    return 1. - shadow * amount;
  }
`
}
