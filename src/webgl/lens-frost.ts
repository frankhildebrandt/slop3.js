export { lensHashGlsl } from './lens-drops.js'

/** After lensHashGlsl. Grow a crystalline mask inward from the lens edge using normalized UVs. */
export const lensFrostGlsl = /* glsl */ `
  float s3LensNoise(vec2 p) {
    vec2 cell = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(s3LensHash(cell), s3LensHash(cell + vec2(1, 0)), f.x), mix(s3LensHash(cell + vec2(0, 1)), s3LensHash(cell + 1.0), f.x), f.y);
  }

  float s3Frost(vec2 uv, float aspect, float frost) {
    vec2 centered = (uv - 0.5) * vec2(aspect, 1.0);
    float edge = smoothstep(0.35, 0.95, length(centered) * 1.25 + (s3LensNoise(uv * 9.0) - 0.5) * 0.35);
    float crystals = s3LensNoise(uv * 70.0) * 0.6 + s3LensNoise(uv * 160.0 + 4.2) * 0.4;
    return clamp(edge * frost * 1.6 - (1.0 - crystals) * 0.5, 0.0, 1.0);
  }
`
