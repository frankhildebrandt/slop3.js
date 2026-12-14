/** Shape a rising flame in the unit square and return straight-alpha HDR color. */
export const torchFlameGlsl = /* glsl */ `
  float s3FlameHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float s3FlameNoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(s3FlameHash(i), s3FlameHash(i + vec2(1.0, 0.0)), f.x), mix(s3FlameHash(i + vec2(0.0, 1.0)), s3FlameHash(i + vec2(1.0)), f.x), f.y);
  }

  vec4 s3TorchFlame(vec2 uv, float seconds, float seed) {
    float t = seconds + seed;
    float y = uv.y;
    float n = s3FlameNoise(vec2(uv.x * 4.0, y * 3.0 - t * 3.1)) * 0.6 + s3FlameNoise(vec2(uv.x * 9.0 + 3.7, y * 7.0 - t * 5.3)) * 0.4;
    float x = (uv.x - 0.5) * 2.0 + (n - 0.5) * 0.55 * y + sin(t * 2.3 + y * 3.1) * 0.08 * y;
    float width = smoothstep(0.0, 0.16, y) * (1.0 - smoothstep(0.12, 0.95, y + (n - 0.5) * 0.38));
    float body = 1.0 - smoothstep(width * 0.45, width + 0.02, abs(x));
    float core = 1.0 - smoothstep(0.0, max(.0001, width * 0.5), abs(x) + y * 0.42);
    vec3 color = mix(vec3(0.95, 0.24, 0.04), vec3(1.0, 0.66, 0.22), body);
    color = mix(color, vec3(1.0, 0.93, 0.72), core);
    float alpha = body * (1.0 - smoothstep(0.5, 1.0, y) * 0.5);
    return vec4(color * 1.7, alpha);
  }
`

/** Add a soft halo centered slightly below mid-height on a wider billboard. */
export const torchGlowGlsl = /* glsl */ `
  vec4 s3TorchGlow(vec2 uv, float seconds, float seed) {
    float flicker = 0.86 + sin(seconds * 13.0 + seed) * 0.06 + sin(seconds * 7.3 + seed * 2.0) * 0.08;
    float falloff = exp(-dot(uv - vec2(0.5, 0.42), uv - vec2(0.5, 0.42)) * 16.0);
    return vec4(vec3(1.0, 0.55, 0.2), falloff * 0.32 * flicker);
  }
`
