/** Read a cell-centered RGB light field. Alpha controls local modulation. */
export const lightSampleGlsl = /* glsl */ `
  vec3 s3LightSample(highp sampler3D field, vec3 cell, vec3 size, float modulation) {
    if (any(lessThan(cell, vec3(.5))) || any(greaterThan(cell, size - .5))) return vec3(0.);
    vec4 light = textureLod(field, cell / size, 0.);
    return light.rgb * (1.0 + light.a * modulation);
  }
`

/** Fade over four cells at the edge. The second weight also attenuates direct lamps indoors. */
export const lightVolumeGlsl = /* glsl */ `
  vec2 s3VolumeWeights(vec3 cell, vec3 size, float exposure) {
    vec3 edge = min(cell, size - cell);
    float inside = smoothstep(1.0, 5.0, min(edge.x, min(edge.y, edge.z)));
    return vec2(inside, inside * (1.0 - smoothstep(.025, .30, exposure)));
  }

  vec3 s3VolumeLight(vec3 light, vec2 weights, float cover, float outdoorGain, float radiance) {
    float openAir = weights.x * (1.0 - cover) * outdoorGain;
    return light * max(weights.y, openAir) * radiance;
  }
`
