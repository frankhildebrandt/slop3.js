/** Combine moving froth with the band of surf around shallow coasts. */
export const shoreFoamGlsl = /* glsl */ `
  float s3ShoreFoam(vec2 p, float seconds, float column, float levelDelta, float flow, float top, float crests) {
    float shore = smoothstep(0.25, 0.75, column) * (1.0 - smoothstep(1.3, 3.1, column));
    shore *= 1.0 - smoothstep(0.15, 0.5, levelDelta);
    float lace = sin(dot(p, vec2(5.9, 7.4)) + sin(p.x * 8.4 - p.y * 6.2) * 0.52 - seconds * 1.95);
    float foam = top * (smoothstep(0.62, 0.93, 0.5 + 0.5 * sin(p.x * 29.0 + sin(p.y * 31.0))) * flow
      + shore * smoothstep(0.67, 0.96, lace) * 0.34);
    return min(1.0, foam + top * crests);
  }
`

/** Return a tumbling ribbon mask for the vertical face of a waterfall. */
export const fallStreakGlsl = /* glsl */ `
  float s3FallStreak(vec2 p, float height, float seconds) {
    float tumble = height * 4.8 + seconds * 12.0;
    float band = sin(dot(p, vec2(26.2, 35.8)) + sin(tumble) * 0.46);
    return pow(max(0.0, band), 4.0) * (0.65 + 0.35 * sin(tumble * 1.9));
  }
`
