export { viewDepthGlsl } from './view-depth.js'

/** Gather six directions with six quadratically spaced samples each. */
export const indirectLightGlsl = /* glsl */ `
  vec3 s3GatherLight(highp sampler2D image, highp sampler2D depth, vec2 center, vec3 position,
                     vec3 normal, vec2 viewport, mat4 inverseProjection, float projectionY,
                     float reach, vec2 jitter) {
    float pixelsPerMeter = viewport.y * projectionY * 0.5 / max(-position.z, 0.1);
    float radius = clamp(reach * pixelsPerMeter, 6.0, viewport.y * 0.22);
    float turn = jitter.x * 6.2831853;
    vec3 gathered = vec3(0.0);
    for (int d = 0; d < 6; d++) {
      float angle = turn + float(d) * 1.047198;
      vec2 direction = vec2(cos(angle), sin(angle));
      for (int s = 0; s < 6; s++) {
        float along = (float(s) + jitter.y) / 6.0;
        vec2 uv = center + direction * along * along * radius / viewport;
        if (any(lessThan(uv, vec2(0.0))) || any(greaterThan(uv, vec2(1.0)))) break;
        float sampleDepth = s3DepthAt(depth, uv);
        if (sampleDepth >= 1.0) continue;
        vec3 toward = s3ViewPosition(uv, sampleDepth, inverseProjection) - position;
        float distance = length(toward);
        if (distance > reach || distance < 0.02) continue;
        float facing = dot(normal, toward / distance);
        if (facing <= 0.05) continue;
        gathered += texture(image, uv).rgb * facing / (1.0 + distance * distance);
      }
    }
    return gathered / 36.0;
  }
`

/** Estimate the receiver tint from its lit color and leave the fog contribution unchanged. */
export const bounceCompositeGlsl = /* glsl */ `
  vec3 s3BounceComposite(vec3 color, vec3 bounce, float strength, float surface) {
    vec3 albedo = color / (dot(color, vec3(0.2126, 0.7152, 0.0722)) + 0.35);
    return color + bounce * clamp(albedo, 0.0, 2.0) * strength * clamp(surface, 0.0, 1.0);
  }
`
