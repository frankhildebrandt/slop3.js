export { viewDepthGlsl } from './view-depth.js'

/** Lens parameters are maximum radius in pixels, reach in view units and relative near blur. */
export const circleOfConfusionGlsl = /* glsl */ `
  #ifndef S3_FOCUS_LENS
    uniform vec3 s3FocusLens;
    #define S3_FOCUS_LENS s3FocusLens
  #endif
  float s3BlurRadius(float distance, float focus, float minimum) {
    if (distance < minimum) return 0.0;
    float defocus = S3_FOCUS_LENS.y * (1.0 / focus - 1.0 / distance);
    return S3_FOCUS_LENS.x * clamp(defocus > 0.0 ? defocus : -defocus * S3_FOCUS_LENS.z, 0.0, 1.0);
  }
`

/** Limit contributions from behind the subject to the center pixel's circle of confusion. */
export const depthOfFieldGlsl = /* glsl */ `
  #ifndef S3_FOCUS_SAMPLES
    #define S3_FOCUS_SAMPLES 32
  #endif
  vec4 s3DepthOfField(highp sampler2D image, highp sampler2D depth, vec2 uv, vec2 viewport,
                      vec2 planes, float focus, float minimum, float jitter) {
    vec4 center = texture(image, uv);
    float centerDistance = s3ViewDistance(s3DepthAt(depth, uv), planes);
    float centerRadius = s3BlurRadius(centerDistance, focus, minimum);
    vec3 sum = center.rgb;
    float weight = 1.0;
    float turn = jitter * 6.2831853;
    for (int i = 0; i < S3_FOCUS_SAMPLES; i++) {
      float along = sqrt((float(i) + 0.5) / float(S3_FOCUS_SAMPLES));
      float angle = float(i) * 2.3999632 + turn;
      vec2 offset = vec2(cos(angle), sin(angle)) * along * max(centerRadius, S3_FOCUS_LENS.x * 0.5);
      vec2 sampleUv = uv + offset / viewport;
      float sampleDistance = s3ViewDistance(s3DepthAt(depth, sampleUv), planes);
      float sampleRadius = s3BlurRadius(sampleDistance, focus, minimum);
      float spread = sampleDistance > centerDistance ? min(sampleRadius, centerRadius) : sampleRadius;
      float reach = smoothstep(length(offset) - 1.0, length(offset) + 0.5, spread);
      sum += texture(image, sampleUv).rgb * reach;
      weight += reach;
    }
    return vec4(sum / weight, center.a);
  }
`
