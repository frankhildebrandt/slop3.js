/** Clip history to local variance before blending with motion and luminance weights. */
export const temporalResolveGlsl = /* glsl */ `
  float s3KarisWeight(vec3 color) {
    return 1.0 / (1.0 + dot(color, vec3(0.2126, 0.7152, 0.0722)));
  }

  vec3 s3TemporalResolve(highp sampler2D image, highp sampler2D history, vec2 uv, vec2 previous,
    vec2 viewport, float valid) {
    vec3 current = textureLod(image, uv, 0.0).rgb;
    if (valid < 0.5 || any(lessThan(previous, vec2(0.0))) || any(greaterThan(previous, vec2(1.0)))) return current;
    vec2 texel = 1.0 / viewport;
    vec3 sum = vec3(0.0), squares = vec3(0.0);
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
      vec3 neighbor = x == 0 && y == 0 ? current : textureLod(image, uv + vec2(x, y) * texel, 0.0).rgb;
      sum += neighbor;
      squares += neighbor * neighbor;
    }
    vec3 mean = sum / 9.0;
    vec3 spread = sqrt(max(squares / 9.0 - mean * mean, 0.0)) * 1.1;
    vec3 clipped = clamp(textureLod(history, previous, 0.0).rgb, mean - spread, mean + spread);
    float motion = length((previous - uv) * viewport);
    float blend = mix(0.08, 0.25, clamp(motion / 12.0, 0.0, 1.0));
    float a = s3KarisWeight(current) * blend, b = s3KarisWeight(clipped) * (1.0 - blend);
    return (current * a + clipped * b) / (a + b);
  }
`
