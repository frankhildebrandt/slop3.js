/** Prepend once when combining the rain and frost functions. */
export const lensHashGlsl = /* glsl */ `
  float s3LensHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
`

/** After lensHashGlsl. Return refraction in XY and coverage in Z for one layer of drops in bottom-up UV space. */
export const lensDropsGlsl = /* glsl */ `
  vec3 s3Drops(vec2 uv, float aspect, float scale, float seconds, float speed, float rain) {
    vec2 grid = uv * vec2(aspect, 1.0) * scale;
    vec2 cell = floor(grid);
    float seed = s3LensHash(cell);
    if (seed > rain * 0.9 + 0.05) return vec3(0.0);
    float life = fract(seconds * speed * (0.4 + seed) + seed * 7.0);
    vec2 local = fract(grid) - 0.5;
    float slide = smoothstep(0.35, 1.0, life);
    vec2 center = vec2((s3LensHash(cell + 3.1) - 0.5) * 0.6, 0.35 - slide * 0.8);
    vec2 offset = (local - center) * vec2(1.0, 1.0 + slide * 0.6);
    float radius = mix(0.13, 0.2, s3LensHash(cell + 9.4));
    float drop = smoothstep(-radius, -radius * 0.55, -length(offset));
    float trail = smoothstep(-0.05, 0.0, -abs(local.x - center.x))
      * step(center.y, local.y) * smoothstep(-0.5, 0.0, center.y - local.y) * slide * 0.35;
    return vec3(offset * drop * 1.8, max(drop, trail));
  }
`
