/** Evaluate fade from depth and the pixel footprint, then add focused light at a projected XZ point. */
export const causticsGlsl = /* glsl */ `
  float s3CausticFocus(vec2 p, float seconds) {
    float t = seconds * 0.64;
    float a = sin(dot(p, vec2(2.9, 1.7)) + t + sin(p.y * 1.57 - t));
    float b = sin(dot(p, vec2(-1.8, 3.4)) - t + sin(p.x * 1.31 + t * 0.63));
    return 1.0 - smoothstep(0.025, 0.24, abs(a + b * 0.59));
  }

  float s3CausticFade(float tint, float depth, float footprint) {
    return tint * (1.0 - smoothstep(1.0, 15.0, depth)) * (1.0 - smoothstep(0.10, 0.32, footprint));
  }

  vec3 s3CausticLight(vec2 p, float seconds, float up, float fade, float strength) {
    float focus = s3CausticFocus(p, seconds);
    float receive = mix(0.28, 1.0, max(0.0, up));
    return vec3(0.10, 0.20, 0.21) * focus * receive * fade * strength;
  }
`
