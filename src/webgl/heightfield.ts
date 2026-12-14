/** Filter both bytes together. Red stores the low byte of each unsigned height. */
export const heightfieldGlsl = /* glsl */ `
  float s3Height(highp sampler2D elevation, vec2 uv, float base) {
    return dot(textureLod(elevation, uv, 0.).rg, vec2(255.0, 65280.0)) + base;
  }
`

/** Central differences in Y-up space. Include heightfieldGlsl first. */
export const heightSlopeGlsl = /* glsl */ `
  vec2 s3HeightSlope(highp sampler2D elevation, vec2 uv, vec2 pixel, float base) {
    vec2 x = vec2(pixel.x, 0.), z = vec2(0., pixel.y);
    float dx = s3Height(elevation, uv + x, base) - s3Height(elevation, uv - x, base);
    float dz = s3Height(elevation, uv + z, base) - s3Height(elevation, uv - z, base);
    return vec2(dx, dz);
  }
`

/** Turn the central differences into a world or view normal. Include heightSlopeGlsl first. */
export const heightNormalGlsl = /* glsl */ `
  vec3 s3HeightNormal(highp sampler2D elevation, vec2 uv, vec2 samples, float spacing, float base, mat3 basis) {
    vec2 slope = s3HeightSlope(elevation, uv, 1.0 / samples, base);
    return normalize(basis * vec3(-slope.x, 2.0 * spacing, -slope.y));
  }
`
