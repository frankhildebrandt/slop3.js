import { heightfieldGlsl, terrainShadowsGlsl } from 'slop3.js/webgl/terrain-shadows'

export const shadow = [heightfieldGlsl, terrainShadowsGlsl, /* glsl */ `
  float ridgeLight(highp sampler2D heights, vec3 point, vec3 sun, float spacing, float peak) {
    vec2 samples = vec2(textureSize(heights, 0));
    return s3TerrainSun(heights, point, sun, 1., samples, (samples - 1.) * spacing, spacing, 0., peak);
  }
`]
