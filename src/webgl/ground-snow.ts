/** Blend an off-grid estimate into a nearest-filtered roof height, one world unit per cell. */
export const snowExposureGlsl = /* glsl */ `
  float s3SnowExposure(highp sampler2D roof, vec3 point, vec2 origin, vec2 grid, float fallback) {
    vec2 uv = (floor(point.xz) - origin + 0.5) / grid;
    vec2 offset = abs(uv - 0.5);
    float region = 1.0 - smoothstep(0.39, 0.49, max(offset.x, offset.y));
    if (region <= 0.0) return fallback;
    float aboveRoof = point.y - textureLod(roof, uv, 0.).r;
    return mix(fallback, smoothstep(-0.16, -0.02, aboveRoof), region);
  }
`

/** Return linear frost color and its coverage. Pass the larger XZ pixel derivative length as footprint. */
export const groundSnowGlsl = /* glsl */ `
  float s3PowderHash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * 0.1031);
    q += dot(q, q.yzx + 31.32);
    return fract((q.x + q.y) * q.z);
  }

  float s3PowderNoise(vec2 p) {
    vec2 cell = floor(p);
    vec2 t = fract(p);
    t = t * t * (3.0 - 2.0 * t);
    return mix(mix(s3PowderHash(cell), s3PowderHash(cell + vec2(1, 0)), t.x),
      mix(s3PowderHash(cell + vec2(0, 1)), s3PowderHash(cell + 1.0), t.x), t.y);
  }

  float s3SnowSlope(float up) {
    return smoothstep(0.42, 0.90, up);
  }

  vec4 s3Snow(vec2 point, float slope, float cover, float detail, float footprint) {
    if (slope <= 0. || cover <= .015) return vec4(0.);
    float drift = 0.68 * s3PowderNoise(point * 0.24) + 0.32 * s3PowderNoise(point * 1.25);
    if (detail > 0.0) drift += (s3PowderNoise(point * vec2(.36, 2.1)) - .5) * .29;
    float threshold = 0.31 + drift * 0.39;
    float settled = smoothstep(threshold - 0.19, threshold + 0.16, cover);
    float settledSnow = (settled * 0.93 + cover * 0.07) * slope;
    float grain = (s3PowderNoise(point * 18.0) - 0.5) * (1.0 - smoothstep(0.02, 0.14, footprint));
    if (detail > 0.0 && footprint < .048) {
      grain += (s3PowderNoise(point * 63.0) - .5) * (1.0 - smoothstep(.008, .048, footprint)) * .82;
    }
    vec3 frost = vec3(0.76, 0.84, 0.9) * (0.91 + cover * 0.12 + grain * 0.14);
    return vec4(frost, settledSnow);
  }
`
