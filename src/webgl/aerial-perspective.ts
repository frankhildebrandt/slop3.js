/** Layer rain and drifting ground mist over the caller's distance opacity. The offset starts at the eye. */
export const aerialPerspectiveGlsl = /* glsl */ `
  float s3AerialFog(vec3 eye, vec3 offset, float distanceHaze, vec2 drift, float detail, float rain,
      float mist, float waterline) {
    float travel = length(offset);
    if (detail > 0.0 && rain > 0.01) {
      float curtain = (1.0 - exp(-max(0.0, travel - 3.0) * .022 * rain));
      float density = .85 + .15 * sin(offset.x * .076 + offset.z * .038 + drift.x + drift.y);
      distanceHaze += (1.0 - distanceHaze) * curtain * density * (.42 + detail * .11);
    }
    if (mist <= 0.01 || travel < 18.0) return distanceHaze;
    vec3 bank = eye + offset * min(0.54, 96.0 / max(travel, 0.001));
    vec2 altitude = 1.0 - smoothstep(waterline + 10.0, waterline + 87.0, vec2(bank.y, eye.y + offset.y));
    vec2 p = bank.xz * 0.022 - drift;
    float bankShape = 0.72 + 0.28 * sin(p.x + 0.61 * sin(p.y)) * cos(p.y);
    float veil = mist * bankShape * max(altitude.x, altitude.y * 0.48) * smoothstep(18.0, 104.0, travel);
    if (detail > 0.0) {
      float bank2 = .5 + .5 * sin(p.x * 1.73 - p.y * .8 + .91 * sin(p.y * 1.6));
      float layer = exp(-max(0.0, bank.y - waterline) * .021);
      veil += (1.0 - veil) * mist * layer * bank2 * smoothstep(20.0, 130.0, travel) * (.22 + .095 * detail);
    }
    return distanceHaze + (1.0 - distanceHaze) * veil;
  }
`
