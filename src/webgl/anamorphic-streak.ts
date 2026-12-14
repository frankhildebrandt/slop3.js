/** Convolve a linear highlight texture along a UV vector using twelve taps on each side. */
export const anamorphicStreakGlsl = /* glsl */ `
  vec3 s3Streak(sampler2D bright, vec2 uv, vec2 stride) {
    vec3 sum = vec3(0.0);
    for (int i = -12; i <= 12; i++) {
      float weight = exp(-abs(float(i)) * 0.18);
      sum += texture(bright, uv + stride * float(i)).rgb * weight;
    }
    return sum * 0.09;
  }
`
