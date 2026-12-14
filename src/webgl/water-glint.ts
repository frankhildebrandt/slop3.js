/** Estimate the reflection fraction for a water surface viewed from either side. */
export const waterFresnelGlsl = /* glsl */ `
  float s3WaterFresnel(float facing, bool above) {
    float fresnel = 0.025 + 0.975 * pow(1.0 - facing, 5.0);
    if (!above) fresnel *= 0.35;
    return fresnel;
  }
`

/** Evaluate the specular lobe in sky space, then tint it once after blending wave fields. */
export const waterGlintGlsl = /* glsl */ `
  float s3SunGlint(vec3 normal, vec3 eye, vec3 sun) {
    if (all(equal(eye, -sun))) return 0.0;
    vec3 halfVector = normalize(eye + sun);
    return pow(max(dot(normal, halfVector), 0.0), 150.0);
  }

  vec3 s3WaterHighlight(float glint, float visible, float clouds, float veil, float warmth) {
    float highlight = glint * visible * (1.0 - clouds * .83) * (1.0 - veil);
    return mix(vec3(1.36, 1.07, .71), vec3(1.72, .57, .18), warmth) * highlight;
  }
`
