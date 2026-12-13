/**
 * Reproject the original UV and gather the shutter interval around a possibly refracted UV.
 * In 'inline' mode update var color using scene, linearSampler, at, p, size, d, reprojection and shutter.
 */
export function motionBlurWgsl(form: 'function' | 'inline' = 'function') {
  const step = /* wgsl */ `
    let prev = reprojection * vec4f(at * vec2f(2,-2) + vec2f(-1,1), d, 1);
    if (prev.w > 0.0001 && shutter > 0.0) {
      var travel = (at - (prev.xy / prev.w * vec2f(0.5,-0.5) + 0.5)) * shutter;
      let span = length(travel * vec2f(size.x / size.y, 1));
      if (span > 0.0006) {
        travel *= min(1.0, 0.06 / span);
        var sum = vec3f(0);
        for (var i = 0; i < 14; i++) {
          sum += textureSampleLevel(scene, linearSampler, p + travel * ((f32(i) + 0.5) / 14.0 - 0.5), 0.0).rgb;
        }
        color = sum / 14.0;
      }
    }`
  if (form === 'inline') return step
  return /* wgsl */ `
  fn motionBlur(scene: texture_2d<f32>, linearSampler: sampler, at: vec2f, p: vec2f, d: f32,
      reprojection: mat4x4f, shutter: f32, center: vec3f) -> vec3f {
    let size = vec2f(textureDimensions(scene));
    var color = center;${step}
    return color;
  }
`
}
