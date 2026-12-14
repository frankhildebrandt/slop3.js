export { skyNoiseGlsl } from './sky-noise.js'

/** Compute damp and puddle masks in Y-up world coordinates. Include skyNoiseGlsl first. */
export const wetGroundGlsl = /* glsl */ `
  struct S3WetGround {
    float damp;
    float pools;
    float level;
    float variation;
  };

  S3WetGround s3WetGround(vec3 p, float normalY, float wetness, float exposure, float detail) {
    float up = max(0.0, normalY);
    float level = smoothstep(0.91, 0.998, up);
    float variation = s3Noise(p.xz * 0.88) * 0.74 + s3Noise(p.xz * 2.5) * 0.26;
    if (detail > 0.0) {
      float runoff = s3Noise(vec2(dot(p.xz, vec2(.78, .63)) * 4.2, p.y * .52));
      variation = mix(variation, runoff, (1.0 - up) * .62);
    }
    float damp = wetness * exposure * mix(0.22, 1.0, up);
    float pools = damp * level * smoothstep(0.57, 0.72, variation + wetness * 0.09);
    return S3WetGround(damp, pools, level, variation);
  }

  float s3WetAlbedo(float damp, float pools, float variation) {
    return 1.0 - damp * mix(0.23, 0.49, variation) - pools * 0.14;
  }
`

/** Return the reflection weight for wet surfaces at a given view cosine. */
export const wetSheenGlsl = /* glsl */ `
  float s3WetSheen(float facing, float damp, float pools, float detail) {
    float grazing = pow(1.0 - facing, 3.5);
    float sheen = pools * (0.12 + grazing * 0.58) + damp * grazing * 0.075;
    if (detail > 0.0) sheen += damp * grazing * (.09 + .12 * pools);
    return sheen;
  }
`
