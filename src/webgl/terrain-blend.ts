/** Find the soft boundary of a filtered residency mask. */
export const terrainEdgeGlsl = /* glsl */ `
  float s3TerrainEdge(float coverage) {
    return 1.0 - smoothstep(.04, .88, abs(coverage * 2.0 - 1.0));
  }
`

/** Use the same threshold at a pixel for both sides of the mesh transition. */
export const terrainGrainGlsl = /* glsl */ `
  float s3TerrainGrain(vec2 pixel) {
    return fract(52.9829189 * fract(dot(floor(pixel), vec2(.06711056, .00583715))));
  }
`

/** Return the terrain color weight, relief fade and discard probability, in that order. */
export const terrainBlendGlsl = /* glsl */ `
  vec3 s3TerrainBlend(float layer, float heightGap, float range, float fade, float edge, float streamEdge) {
    float distanceFade = smoothstep(16.0, 32.0, range);
    if (layer > .75) {
      float matchesTerrain = 1.0 - smoothstep(20.0, 44.0, heightGap);
      float surfaceBlend = edge * distanceFade * (1.0 - smoothstep(2.0, 14.0, heightGap));
      float blend = max(sqrt(fade) * matchesTerrain, surfaceBlend);
      return vec3(blend, blend, fade * matchesTerrain);
    }
    if (layer > .4) return vec3(0., .75 * edge * distanceFade, fade);
    if (layer > 0.) return vec3(0., 0., max(fade, streamEdge * distanceFade));
    return vec3(0.);
  }
`
