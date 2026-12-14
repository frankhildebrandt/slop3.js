export { skyNoiseGlsl } from './sky-noise.js'

/** Include skyNoiseGlsl once. Use this single grid for low-cost rain on level surfaces. */
export const rainImpactGlsl = /* glsl */ `
  float s3RainImpact(vec2 p, float footprint, float seconds, float rain) {
    vec2 grid = p * 1.55;
    vec2 cell = floor(grid);
    float age = fract(seconds * 1.7 + s3Hash(cell + 37.4));
    vec2 offset = vec2(s3Hash(cell + 11.7), s3Hash(cell - 23.5));
    float distanceToDrop = length(fract(grid) - mix(vec2(0.29), vec2(0.71), offset));
    float radius = age * 0.39 + 0.026;
    float ring = 1.0 - smoothstep(0.012, 0.026 + footprint * 0.62, abs(distanceToDrop - radius));
    float splash = (1.0 - smoothstep(0.027, 0.073 + footprint * 0.5, distanceToDrop)) *
      (1.0 - smoothstep(0.05, 0.25, age));
    float count = step(s3Hash(cell + 51.8), 0.22 + rain * 0.74);
    return (ring * (1.0 - smoothstep(0.10, 0.70, age)) + splash * 1.25) * count *
      (1.0 - smoothstep(0.044, 0.20, footprint));
  }
`

/** Include skyNoiseGlsl once. Filter dynamic rings by their footprint in world units. */
export const filmDropsGlsl = /* glsl */ `
  float s3FilmDrops(vec2 p, float footprint, float scale, float seconds, float rain) {
    vec2 grid = p * scale;
    vec2 cell = floor(grid);
    float seed = s3Hash(cell + 41.8 + scale);
    float tick = seconds * (1.0 + seed * 1.7) + seed * 18.4;
    float eventSeed = s3Hash(cell + floor(tick) * 4.1);
    float age = fract(tick);
    vec2 center = .25 + .50 * vec2(eventSeed, s3Hash(cell + floor(tick) * 3.6));
    float distanceToDrop = length(fract(grid) - center);
    float radius = age * mix(.20, .47, seed) + .018;
    float ring = 1.0 - smoothstep(.007, .032 + footprint * scale * .66, abs(distanceToDrop - radius));
    float splash = (1.0 - smoothstep(.022, .075, distanceToDrop)) * (1.0 - smoothstep(.02, .16, age));
    float contrast = .62 * ring + splash;
    return contrast * exp(-age * 2.4) * step(eventSeed, rain) * (1.0 - smoothstep(.04, .3, footprint * scale));
  }
`
