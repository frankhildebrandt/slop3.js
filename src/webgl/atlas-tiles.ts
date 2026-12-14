/** Repeat a single padded cell using gradients of continuous tile coordinates, with the first row at the top. */
export const atlasTilesGlsl = /* glsl */ `
  vec2 s3TileCell(float index, float columns) {
    float tile = floor(index + 0.5);
    return vec2(mod(tile, columns), floor(tile / columns));
  }

  float s3TileWeight(vec2 dx, vec2 dy) {
    return 1.0 - smoothstep(0.28, 0.9, max(length(dx), length(dy)));
  }

  vec2 s3TileUv(vec2 uv, vec2 cell, vec3 grid) {
    float stride = grid.y + 2. * grid.z;
    float side = grid.x * stride;
    vec2 pixel = cell * stride + grid.z + vec2(fract(uv.x), 1. - fract(uv.y)) * grid.y;
    return vec2(pixel.x, side - pixel.y) / side;
  }

  vec4 s3AtlasTile(highp sampler2D atlas, vec2 uv, vec2 cell, vec3 grid, vec2 dx, vec2 dy) {
    float scale = grid.y / (grid.x * (grid.y + 2. * grid.z));
    return textureGrad(atlas, s3TileUv(uv, cell, grid), dx * scale, dy * scale);
  }
`

/** Preserve luminance variation around the original mean in grade.a. Zero means no tint. */
export const tileTintGlsl = /* glsl */ `
  vec3 s3TileTint(vec3 color, vec4 grade) {
    if (grade.a <= 0.0) return color;
    float grain = dot(color, vec3(.2126, .7152, .0722)) / grade.a;
    return grade.rgb * mix(1.0, clamp(grain, 0.0, 4.5), 0.82);
  }
`
