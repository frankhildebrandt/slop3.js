/** Return the UV offset to add for red and subtract for blue. */
export const lensShiftGlsl = /* glsl */ `
  vec2 s3LensShift(vec2 uv, float amount) {
    return (uv - 0.5) * amount * dot(uv - 0.5, uv - 0.5);
  }
`

/** Return a multiplicative attenuation for the corners of a display image. */
export const vignetteGlsl = /* glsl */ `
  float s3Vignette(vec2 uv, float aspect, float amount) {
    vec2 edge = (uv - 0.5) * vec2(aspect, 1.0);
    return mix(1.0, 1.0 - smoothstep(0.35, 1.05, length(edge)) * 0.55, amount);
  }
`

/** Return the time-dependent lens offset for a partially submerged view. */
export const lensRippleGlsl = /* glsl */ `
  vec2 s3LensRipple(vec2 uv, float seconds, float amount) {
    return vec2(sin(uv.y * 26.0 + seconds * 1.7), cos(uv.x * 21.0 + seconds * 1.3)) * 0.0024 * amount;
  }
`
