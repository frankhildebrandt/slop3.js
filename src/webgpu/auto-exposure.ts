/** Meter the center-weighted log luminance once per frame and approach the target asymmetrically. */
export const adaptWgsl = /* wgsl */ `
  fn adapt(scene: texture_2d<f32>, previous: f32, elapsed: f32, valid: f32) -> f32 {
    return adaptScaled(scene, previous, elapsed, valid, 1.0);
  }

  fn adaptScaled(scene: texture_2d<f32>, previous: f32, elapsed: f32, valid: f32, radianceScale: f32) -> f32 {
    let size = vec2f(textureDimensions(scene));
    var sum = 0.0;
    var weight = 0.0;
    for (var i = 0; i < 256; i++) {
      let p = (vec2f(f32(i % 16), f32(i / 16)) + 0.5) / 16.0;
      let w = mix(1.0, 0.3, smoothstep(0.1,0.5,length(p - 0.5)));
      let light = dot(textureLoad(scene, vec2i(p * size), 0).rgb * radianceScale, vec3f(0.2126,0.7152,0.0722));
      sum += log(max(light,0.0001)) * w;
      weight += w;
    }
    let goal = clamp(pow(0.2 / exp(sum / weight), 0.62), 0.45, 1.8);
    let speed = select(0.9, 2.6, goal < previous);
    return select(goal, mix(previous, goal, 1.0 - exp(-elapsed * speed)), valid > 0.5);
  }`
