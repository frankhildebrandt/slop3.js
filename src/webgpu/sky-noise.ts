/** Shared value noise for the sky libraries. Include it once per shader module. */
export const skyNoiseWgsl = /* wgsl */ `
  fn skyHash(p: vec2f) -> f32 {
    var q = fract(p.xyx * .1031);
    q += vec3f(dot(q, q.yzx + vec3f(33.33)));
    return fract((q.x + q.y) * q.z);
  }
  fn skyNoise(p: vec2f) -> f32 {
    let i = floor(p);
    let t = fract(p);
    let f = t * t * (vec2f(3.) - 2. * t);
    return mix(mix(skyHash(i), skyHash(i + vec2f(1., 0.)), f.x),
      mix(skyHash(i + vec2f(0., 1.)), skyHash(i + vec2f(1.)), f.x), f.y);
  }
  fn skyCloud(p: vec2f, detail: f32) -> f32 {
    let swirl = mat2x2f(1.7, -1.18, 1.18, 1.7);
    var density = skyNoise(p) * .54 + skyNoise(swirl * p + vec2f(8.2)) * .28
      + skyNoise(swirl * swirl * p - vec2f(3.4)) * .12 + skyNoise(p * 7.93) * .06;
    if (detail > 0.) { density += (skyNoise(swirl * p * 7.9 + vec2f(21.)) - .5) * .072; }
    if (detail > 1.) { density += (skyNoise(p * 26.1 - vec2f(7.)) - .5) * .029; }
    return density;
  }
`
