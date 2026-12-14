export { skyNoiseGlsl } from './sky-noise.js'

/** Prepend skyNoiseGlsl. Each lane launches one seeded streak over the projected sky. */
export const meteorsGlsl = /* glsl */ `
  float s3MeteorTrail(float along, float across, float age) {
    float wake = smoothstep(-0.12, -0.012, along) * (1.0 - smoothstep(0.0, 0.009, along));
    float core = exp(-across * 820.0) * wake;
    float glow = exp(-across * 240.0) * wake * 0.16;
    return (core + glow) * smoothstep(0.01, 0.055, age) * (1.0 - smoothstep(0.13, 0.42, age));
  }

  float s3Meteor(vec2 point, float lane, vec2 heading, float seconds, float variant) {
    float tick = seconds * (0.22 + lane * 0.027) + lane * 0.37 + variant;
    float age = fract(tick), slot = floor(tick);
    vec2 seed = vec2(slot, lane * 13.17 + variant * 51.1);
    vec2 origin = (vec2(s3Hash(seed), s3Hash(seed + vec2(31.2, 67.4))) - 0.5) * 1.38;
    vec2 travel = normalize(vec2(-heading.y + lane * 0.29, heading.x - 0.48));
    vec2 delta = point - origin - travel * age * 0.8;
    float along = dot(delta, travel);
    float across = abs(dot(delta, vec2(-travel.y, travel.x)));
    return s3MeteorTrail(along, across, age);
  }
`
