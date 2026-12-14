import { heatColumnGlsl, heatHazeGlsl } from 'slop3.js/webgl/heat-haze'

export const plume = [heatColumnGlsl, heatHazeGlsl, /* glsl */ `
  vec2 shimmer(vec2 uv, float aspect, float seconds, float heat) {
    return uv + s3HeatOffset(uv, aspect, seconds, heat);
  }

  vec4 hotAir(sampler2D hdr, highp sampler2D depth, vec2 uv, float aspect, float seconds) {
    float heat = s3HeatColumn(hdr, depth, uv);
    return texture(hdr, shimmer(uv, aspect, seconds, heat));
  }
`]
