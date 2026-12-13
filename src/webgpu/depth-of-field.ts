/**
 * Gather defocus in diopters around the center depth. An aperture of one uses the selected lens at full strength.
 * Pass 'inline' as the second option to update var color from scene, linearSampler, z, p, size, d and range at full aperture.
 */
export function depthOfFieldWgsl(mode: 'cinematic' | 'subtle' = 'cinematic', form: 'function' | 'inline' = 'function') {
  const lens = mode === 'cinematic'
  const step = /* wgsl */ `
    let focus = textureLoad(z, vec2i(size * 0.5), 0);
    let diff = (d - focus) * (1.0 / range.x - 1.0 / range.y) * ${lens ? '4.0' : '3.0'};
    let radius = saturate(max(diff, -diff * ${lens ? '0.5' : '0.2'})) * size.y / 1080.0 * ${lens ? '12.0' : '5.0'}${form === 'inline' ? '' : ' * saturate(aperture)'};
    if (radius > 0.5) {
      var sum = color;
      var weight = 1.0;
      for (var i = 0; i < 16; i++) {
        let angle = f32(i) * 2.3999632;
        let sampleUv = p + vec2f(cos(angle), sin(angle)) * sqrt((f32(i)+0.5)/16.0) * radius / size;
        if (all(sampleUv >= vec2f(0)) && all(sampleUv < vec2f(1))) {
          sum += textureSampleLevel(scene, linearSampler, sampleUv, 0.0).rgb;
          weight += 1.0;
        }
      }
      color = sum / weight;
    }`
  if (form === 'inline') return step
  return /* wgsl */ `
  fn depthOfField(scene: texture_2d<f32>, linearSampler: sampler, z: texture_depth_2d, p: vec2f, d: f32,
      range: vec2f, center: vec3f, aperture: f32) -> vec3f {
    let size = vec2f(textureDimensions(scene));
    var color = center;${step}
    return color;
  }
`
}
