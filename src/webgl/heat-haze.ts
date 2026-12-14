/** Estimate heat in the column below a pixel. Ignore sky, cool surfaces and bright white lights. */
export const heatColumnGlsl = /* glsl */ `
  float s3HeatSource(vec3 color) {
    float glow = smoothstep(1.6, 4.0, color.r);
    float warmth = clamp((color.r - color.b * 1.6) / max(color.r, 1e-3), 0.0, 1.0);
    return glow * smoothstep(0.55, 0.85, warmth);
  }

  float s3HeatColumn(sampler2D image, highp sampler2D depth, vec2 uv) {
    float heat = 0.0;
    for (int i = 1; i <= 10; i++) {
      vec2 point = uv - vec2(0.0, float(i) * 0.011);
      if (textureLod(depth, point, 0.0).x >= 1.0) continue;
      heat += s3HeatSource(textureLod(image, point, 0.0).rgb) * (1.0 - float(i) / 11.0);
    }
    return clamp(heat * 0.45, 0.0, 1.0);
  }
`

/** Convert local heat to a small animated UV offset for the color pass. */
export const heatHazeGlsl = /* glsl */ `
  vec2 s3HeatOffset(vec2 uv, float aspect, float seconds, float heat) {
    vec2 p = uv * vec2(aspect, 1.0);
    return vec2(
      sin(p.y * 48.0 - seconds * 7.0 + sin(p.x * 23.0 + seconds * 1.9) * 1.5),
      cos(p.x * 39.0 + p.y * 17.0 - seconds * 5.0)
    ) * 0.0012 * heat;
  }
`
