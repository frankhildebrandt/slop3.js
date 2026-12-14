import { atlasTilesGlsl, tileTintGlsl } from 'slop3.js/webgl/atlas-tiles'

export const mosaic = [atlasTilesGlsl, tileTintGlsl, /* glsl */ `
  vec3 tileColor(highp sampler2D atlas, vec2 uv, float index, vec3 grid, vec4 tint) {
    vec2 dx = dFdx(uv), dy = dFdy(uv);
    vec2 cell = s3TileCell(index, grid.x);
    vec3 sampleColor = s3AtlasTile(atlas, uv, cell, grid, dx, dy).rgb;
    return mix(tint.rgb, s3TileTint(sampleColor, tint), s3TileWeight(dx, dy));
  }
`]
