/** Compress the excess above a linear threshold without changing its hue. */
export const flareBrightGlsl = /* glsl */ `
  vec3 s3FlareBright(vec3 color, float threshold) {
    vec3 excess = max(color - threshold, 0.0);
    return excess / (1.0 + max(excess.r, max(excess.g, excess.b)));
  }
`

/** Mirror bright features with chromatic separation, following John Chapman's pseudo lens flare. */
export const lensGhostsGlsl = /* glsl */ `
  vec3 s3FlareSpread(sampler2D bright, vec2 uv, vec2 direction) {
    return vec3(texture(bright, uv + direction * .006).r, texture(bright, uv).g, texture(bright, uv - direction * .006).b);
  }

  vec3 s3FlareTint(float position) {
    return 0.6 + 0.4 * cos(6.2831853 * (position + vec3(0.0, 0.33, 0.67)));
  }

  vec3 s3LensGhosts(sampler2D bright, vec2 uv) {
    vec2 mirrored = vec2(1.0) - uv;
    vec2 ghostStep = (vec2(0.5) - mirrored) * 0.34;
    vec2 ray = ghostStep + 1e-5;
    vec2 direction = dot(ray, ray) > 0.0 ? normalize(ray) : vec2(.70710678);
    vec3 result = vec3(0.0);
    for (int i = 0; i < 6; i++) {
      vec2 point = fract(mirrored + ghostStep * float(i));
      float weight = pow(max(0.0, 1.0 - length(vec2(0.5) - point) / 0.7071), 8.0);
      result += s3FlareSpread(bright, point, direction) * weight * s3FlareTint(float(i) / 6.0);
    }
    vec2 halo = fract(mirrored + direction * 0.42);
    float ring = pow(max(0.0, 1.0 - length(vec2(0.5) - halo) / 0.7071), 6.0);
    return result + s3FlareSpread(bright, halo, direction) * ring * vec3(0.6, 0.75, 1.0);
  }
`
