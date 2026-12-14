/** Warm or cool linear RGB with a signed temperature in [-1, 1] while preserving luminance. */
export const whiteBalanceGlsl = /* glsl */ `
  vec3 s3WhiteBalance(vec3 color, float temperature) {
    vec3 shifted = color * vec3(1.0 + 0.14 * temperature, 1.0 + 0.015 * temperature, 1.0 - 0.16 * temperature);
    float before = dot(color, vec3(0.2126, 0.7152, 0.0722)), after = dot(shifted, vec3(0.2126, 0.7152, 0.0722));
    return shifted * before / max(after, 1e-4);
  }
`

/** Desaturate dim light and bias it toward blue before tone mapping. */
export const scotopicGlsl = /* glsl */ `
  vec3 s3Scotopic(vec3 color, float strength) {
    float luminance = dot(color, vec3(0.2126, 0.7152, 0.0722));
    float rods = dot(color, vec3(0.06, 0.48, 0.46));
    float night = (1.0 - smoothstep(0.004, 0.09, luminance)) * strength;
    return mix(color, rods * vec3(0.58, 0.78, 1.18), night * 0.8);
  }
`

/** Adjust display saturation and contrast around middle gray. One is neutral for both. */
export const displayGradeGlsl = /* glsl */ `
  vec3 s3DisplayGrade(vec3 color, float saturation, float contrast) {
    float luminance = dot(color, vec3(0.2126, 0.7152, 0.0722));
    color = max(mix(vec3(luminance), color, saturation), 0.0);
    return clamp((color - 0.46) * contrast + 0.46, 0.0, 1.0);
  }
`
