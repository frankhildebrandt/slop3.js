export { skyNoiseGlsl } from './sky-noise.js'

/** Prepend skyNoiseGlsl. Aim the curtains along a unit XZ heading and blend from green to violet. */
export const auroraGlsl = /* glsl */ `
  vec3 s3Ribbon(float bearing, float height, float layer, float violet, float seconds, float variant, float detail) {
    float wave = 5.0 + variant * 4.0;
    float fold = sin(bearing * wave + seconds * 0.19 + layer) + 0.31 * sin(bearing * 16.8 - seconds * 0.36);
    float bottom = 0.14 + layer * 0.073 + fold * 0.038 + sin(bearing * 2.0) * 0.049;
    float h = height - bottom;
    float veil = smoothstep(-0.017, 0.022, h) * exp(-max(0.0, h) * 7.6);
    float pleats = s3Noise(vec2(bearing * 103.0 + sin(h * 10.0 + layer), seconds * 0.14 + layer));
    if (detail > 0.0) {
      float fibers = s3Noise(vec2(bearing * 263.0 + fold * 4.0 + h * 6.0, seconds * .19 + layer * 2.0));
      pleats *= .68 + fibers * .64;
    }
    float arc = 1.0 - smoothstep(0.56, 1.23, abs(bearing + layer * 0.16));
    vec3 base = mix(vec3(0.04, 0.78, 0.38), vec3(0.21, 0.26, 0.92), violet);
    vec3 edge = mix(vec3(0.27, 0.11, 0.63), vec3(0.82, 0.14, 0.49), violet);
    return mix(base, edge, smoothstep(0.025, 0.19, h)) * veil * arc * (0.09 + pleats * pleats * 0.58);
  }

  vec3 s3Aurora(vec3 ray, vec2 heading, float violet, float seconds, float variant, float detail) {
    float forward = dot(ray.xz, heading);
    float side = dot(ray.xz, vec2(-heading.y, heading.x));
    float bearing = atan(side, max(0.001, forward));
    vec3 arcs = s3Ribbon(bearing, ray.y, 0.0, violet, seconds, variant, detail) + s3Ribbon(bearing, ray.y, 1.8, violet, seconds, variant, detail) * 0.54;
    if (detail > 1.0) arcs += s3Ribbon(bearing + .10, ray.y, 2.8, 1.0 - violet * .6, seconds, variant, detail) * .29;
    return arcs * smoothstep(0.035, 0.53, forward);
  }
`
