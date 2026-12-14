/** Hash, smooth value noise and a cloud field. Detail 0, 1 or 2 adds progressively finer bands. */
export const skyNoiseGlsl = /* glsl */ `
  float s3Hash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * 0.1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }

  float s3Noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(s3Hash(i), s3Hash(i + vec2(1,0)), f.x),
      mix(s3Hash(i + vec2(0,1)), s3Hash(i + 1.0), f.x), f.y);
  }

  float s3CloudShape(vec2 p, float detail) {
    mat2 swirl = mat2(1.7, -1.18, 1.18, 1.7);
    float density = s3Noise(p) * 0.54 + s3Noise(swirl * p + 8.2) * 0.28
      + s3Noise(swirl * swirl * p - 3.4) * 0.12 + s3Noise(p * 7.93) * 0.06;
    if (detail > 0.0) density += (s3Noise(swirl * p * 7.9 + 21.0) - .5) * .072;
    if (detail > 1.0) density += (s3Noise(p * 26.1 - 7.0) - .5) * .029;
    return density;
  }
`
