/** Estimate one-way path length and scatter in linear light. */
export const waterBodyGlsl = /* glsl */ `
  float s3WaterTravel(float column, float facing) {
    return max(column - 0.1, 0.3) / max(0.44, facing);
  }

  vec3 s3WaterBody(vec3 shallow, float ocean, float storm, float travel, float daylight) {
    float absorption = 1.0 - exp(-travel * 0.18) * (1.0 - ocean);
    vec3 deep = mix(vec3(0.022, 0.105, 0.14), vec3(0.016, 0.072, 0.131), ocean);
    vec3 water = mix(shallow, deep, absorption) * mix(0.40, 1.0, daylight);
    return mix(water, water * vec3(0.52, 0.65, 0.84), storm);
  }
`

/** Light reflected by the bottom crosses the water column twice. */
export const waterOpacityGlsl = /* glsl */ `
  float s3WaterTransmission(float travel) {
    return exp(-travel * 0.10);
  }

  float s3WaterOpacity(float travel, float fresnel) {
    float bottom = 0.76 * s3WaterTransmission(travel * 2.0) * (1.0 - smoothstep(4.0, 16.0, travel));
    return 1.0 - bottom * (1.0 - fresnel);
  }
`
