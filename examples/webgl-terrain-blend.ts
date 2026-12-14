import { terrainEdgeGlsl, terrainGrainGlsl, terrainBlendGlsl } from 'slop3.js/webgl/terrain-blend'

export const transition = [terrainEdgeGlsl, terrainGrainGlsl, terrainBlendGlsl, /* glsl */ `
  vec3 terrainWeights(float coverage, float distanceToEye, float heightGap) {
    float edge = s3TerrainEdge(coverage);
    float fade = smoothstep(48., 72., distanceToEye);
    return s3TerrainBlend(1., heightGap, distanceToEye, fade, max(edge, fade), edge);
  }
`]
