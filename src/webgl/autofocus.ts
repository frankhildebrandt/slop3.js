export { viewDepthGlsl } from './view-depth.js'

/** Average diopters across a 3×3 patch, excluding the sky and objects inside the cutoff. */
export const autofocusGlsl = /* glsl */ `
  float s3AutoFocus(highp sampler2D image, vec2 center, vec2 spread, vec2 planes,
                    float minimum, vec2 focusRange) {
    float diopters = 0.0;
    float count = 0.0;
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
      float depth = s3DepthAt(image, center + vec2(x, y) * spread);
      float distance = s3ViewDistance(depth, planes);
      if (depth >= 1.0 || distance < minimum) continue;
      diopters += 1.0 / distance;
      count += 1.0;
    }
    return count > 0.0 ? clamp(count / diopters, focusRange.x, focusRange.y) : focusRange.y;
  }
`
