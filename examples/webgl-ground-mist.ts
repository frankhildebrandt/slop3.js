import { groundMistGlsl } from 'slop3.js/webgl/ground-mist'

export const mist = [groundMistGlsl, /* glsl */ `
  float forestMist(highp sampler2D floorMap, highp sampler2D noiseMap, vec3 eye, vec3 point,
                   vec2 drift, float density) {
    return s3GroundMist(floorMap, noiseMap, eye, point, vec2(-16.), vec2(32.), drift, 32., density, 6);
  }
`]
