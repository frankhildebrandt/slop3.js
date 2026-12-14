export { skyNoiseGlsl } from './sky-noise.js'

/** Prepend skyNoiseGlsl. Supply projected sky coordinates and ray elevation in a fragment shader. */
export const starfieldGlsl = /* glsl */ `
  float s3Star(vec2 point, float threshold) {
    float value = s3Hash(floor(point));
    vec2 offset = vec2(s3Hash(floor(point) + 17.5), s3Hash(floor(point) - 41.0)) * 0.5 + 0.25;
    float radius = length(fract(point) - offset);
    return smoothstep(threshold, 1.0, value) * (1.0 - smoothstep(0.012, 0.19, radius));
  }

  vec3 s3Starfield(vec2 point, float height, float brightness, float detail) {
    float bright = s3Star(point * 164.0, 0.984);
    float dim = s3Star(point * 319.0 + 43.7, 0.953) * 0.36;
    float starCoverage = 1.0 - smoothstep(.25, .9, length(fwidth(point)) * 497.0);
    float farStars = detail > 1.0 ? s3Star(point * 497.0 - 23.9, .977) * .28 * starCoverage : 0.0;
    return vec3(1.0, 1.05, 1.21) * (bright + dim + farStars) * brightness * smoothstep(0.018, 0.25, height);
  }
`
