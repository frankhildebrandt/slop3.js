/** Distort projected reflections and blend them out at the texture border. */
export const planarReflectionGlsl = /* glsl */ `
  vec3 s3PlanarReflection(highp sampler2D mirror, vec3 fallback, vec4 projected, vec2 slope,
    float facing, float chop) {
    if (projected.w <= 0.0) return fallback;
    vec2 uv = projected.xy / projected.w + slope * (0.08 + 0.1 * (1.0 - facing));
    vec2 edge = min(uv, 1.0 - uv);
    float blend = smoothstep(0.0, 0.075, min(edge.x, edge.y)) * (1.0 - chop * 0.58);
    return mix(fallback, texture(mirror, clamp(uv, 0.0, 1.0)).rgb, blend);
  }
`
