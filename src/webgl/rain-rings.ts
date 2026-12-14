/** Add concentric rain impacts to a water slope. Detail 1 and 2 enable two progressively finer grids. */
export const rainRingsGlsl = /* glsl */ `
  vec2 s3RainRings(vec2 p, float rate, float rainfall, float seconds) {
    vec2 cell = floor(p);
    float seed = fract(sin(dot(cell, vec2(17.31, 51.18))) * 12364.93);
    float age = fract(seconds * (rate + .34 * seed) + seed * 17.3);
    float center = .26 + .48 * seed;
    vec2 delta = fract(p) - vec2(center, .88 - center);
    float radius = length(delta);
    float front = radius - age * .44;
    float ring = cos(front * 53.0) * (1.0 - smoothstep(.012, .066, abs(front)));
    float coverage = 1.0 - smoothstep(.3, 1.7, fwidth(p.x) + fwidth(p.y));
    float drops = smoothstep(seed - .10, seed + .07, rainfall);
    return delta / max(radius, .025) * ring * drops * coverage * (1.0 - age) * .072;
  }

  vec2 s3RainSlope(vec2 slope, vec2 position, float rainfall, float seconds, float detail) {
    if (rainfall > 0.05) {
      vec2 impact = position * 4.0;
      vec2 cell = floor(impact);
      float seed = fract(sin(dot(cell, vec2(15.31, 47.73))) * 14307.12);
      float age = fract(seconds * 2.3 + seed * 12.0);
      vec2 radial = fract(impact) - 0.5;
      float circle = length(radial);
      float ring = circle - age * 0.48;
      float ripple = sin(ring * 69.0) * (1.0 - smoothstep(0.012, 0.075, abs(ring))) * (1.0 - age);
      float density = smoothstep(seed - 0.08, seed + 0.08, rainfall);
      float antialias = 1.0 - smoothstep(0.35, 2.0, fwidth(impact.x) + fwidth(impact.y));
      slope += radial * ripple * density * antialias * mix(0.18, 0.78, rainfall);
      for (int i = 0; i < 2; ++i) {
        if (float(i) >= detail) break;
        vec2 p = i == 0 ? position * 3.4 + 13.6 : vec2(-position.y, position.x) * 6.7 - 34.1;
        float rate = i == 0 ? 1.64 : 2.6;
        slope += s3RainRings(p, rate, rainfall, seconds) * (i == 0 ? 1.0 : .72);
      }
    }
    return slope;
  }
`
