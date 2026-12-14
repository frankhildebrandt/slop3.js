/** Return displacement in UV units and its length in viewport heights. */
export const shutterTravelGlsl = /* glsl */ `
  vec3 s3ShutterTravel(vec2 uv, vec2 previous, vec2 viewport, float shutter) {
    vec2 travel = (uv - previous) * shutter;
    float distance = length(travel * vec2(viewport.x / viewport.y, 1.0));
    return vec3(travel, distance);
  }
`

/** Integrate linear RGB over a centered fourteen-tap shutter. */
export const motionBlurGlsl = /* glsl */ `
  vec3 s3MotionBlur(highp sampler2D image, vec2 uv, vec2 travel, float jitter) {
    vec3 sum = vec3(0.0);
    for (int i = 0; i < 14; i++) {
      float along = (float(i) + jitter) / 14.0 - 0.5;
      sum += texture(image, uv + travel * along).rgb;
    }
    return sum / 14.0;
  }
`
