/** Filter short waves with screen derivatives. Warp the XZ position by flow before evaluating the slope. */
export const waterWavesGlsl = /* glsl */ `
  float s3Ripple(float phase) {
    float coverage = 1.0 - smoothstep(0.75, 3.15, fwidth(phase));
    return cos(phase) * coverage;
  }

  vec2 s3Wave(vec2 p, vec2 direction, float frequency, float speed, float amplitude, float seconds) {
    return direction * (s3Ripple(dot(p, direction) * frequency + seconds * speed) * amplitude);
  }

  vec2 s3WavePoint(vec2 position, vec2 flow, float seconds) {
    vec2 p = position - flow * (seconds * 0.88);
    return p + 0.36 * sin(vec2(p.y * 0.33 + p.x * 0.08 + seconds * 0.22, p.x * 0.27 - p.y * 0.11 - seconds * 0.21));
  }

  vec2 s3WaveSlope(vec2 p, vec2 heading, vec2 direction, float seconds, float chop, float ocean) {
    vec2 slope = s3Wave(p, vec2(0.8, 0.6), 1.6, -1.38, 0.075, seconds)
      + s3Wave(p, vec2(-0.4, 0.92), 2.9, -2.03, 0.047, seconds)
      + s3Wave(p, vec2(0.94, -0.34), 5.7, -2.51, 0.024, seconds)
      + s3Wave(p, vec2(-0.71, -0.71), 11.6, 3.2, 0.010, seconds);
    slope *= mix(0.38, 0.92, chop);
    slope += direction * (s3Ripple(heading.x * 1.45 - seconds * 2.6) * (0.068 + ocean * 0.17) * chop);
    return slope;
  }
`
