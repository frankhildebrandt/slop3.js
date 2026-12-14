/** Rotate into wind space and keep vertex and fragment phases in radians. */
export const seaPhasesGlsl = /* glsl */ `
  vec2 s3SeaHeading(vec2 position, vec2 wind, vec2 offset) {
    vec2 side = vec2(-wind.y, wind.x);
    return vec2(dot(position, wind), dot(position, side)) + offset;
  }

  vec4 s3SeaPhases(vec2 heading, vec2 wind, vec2 shift, vec2 frequency, vec2 crossDirection) {
    vec2 crossWind = wind * crossDirection.x + vec2(-wind.y, wind.x) * crossDirection.y;
    float a = heading.x * frequency.x - shift.x;
    float b = dot(heading, crossDirection) * frequency.y - shift.y;
    return vec4(a, b, crossWind);
  }

  float s3SeaCrest(vec2 phase, vec2 coverage, float ratio) {
    return dot(vec2(sin(phase.x), ratio * sin(phase.y)), coverage) / (1.0 + ratio);
  }
`

/** Append after seaPhasesGlsl in the fragment stage to suppress subpixel swell. */
export const seaSlopeGlsl = /* glsl */ `
  vec3 s3Swell(vec4 phase, vec2 wind, vec2 frequency, float ratio, float amplitude) {
    vec2 coverage = 1.0 - smoothstep(vec2(0.65), vec2(2.8), fwidth(phase.xy));
    vec2 slope = wind * (cos(phase.x) * frequency.x * coverage.x)
      + phase.zw * (cos(phase.y) * (frequency.y * ratio) * coverage.y);
    return vec3(slope * (amplitude / (1.0 + ratio)), s3SeaCrest(phase.xy, coverage, ratio));
  }
`
