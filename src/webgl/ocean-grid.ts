/** Fit an axis-aligned patch to the camera while leaving its outermost vertices on the boundary. */
export const oceanGridGlsl = /* glsl */ `
  vec2 s3OceanGrid(vec2 world, vec2 cell, vec2 eye, vec2 center, vec2 span, float segments) {
    vec2 halfSize = span * .5;
    vec2 nearGrid = floor(eye) + round(cell * segments);
    vec2 edge = step(vec2(.5 - .5 / segments), abs(cell));
    return mix(clamp(nearGrid, center - halfSize, center + halfSize), world, edge);
  }
`

/** Keep displacement away from the eye and fade it before the stretched outer ring. */
export const swellFadeGlsl = /* glsl */ `
  float s3SwellFade(float range, vec4 limits) {
    return smoothstep(limits.x, limits.y, range) * (1.0 - smoothstep(limits.z, limits.w, range));
  }
`
