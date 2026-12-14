import { microDetailGlsl, surfaceDetailGlsl } from 'slop3.js/webgl/surface-detail'

const grid = { columns: 1, tile: 224, gutter: 16, slots: 8, padding: 1 / 32 }

export const finish = [microDetailGlsl, surfaceDetailGlsl(grid), /* glsl */ `
  vec4 wornMetal(highp sampler2D details, vec2 uv, float resolution, float roughness) {
    S3Detail grain = s3SurfaceDetail(details, uv, resolution, true);
    return vec4(grain.gain, grain.slope, mix(roughness, grain.roughness, grain.blend));
  }
`]
