export { viewDepthGlsl } from './view-depth.js'

/** Interleaved gradient noise at a pixel center. Keep frame at zero without temporal accumulation. */
export const screenNoiseGlsl = /* glsl */ `
  float s3ScreenNoise(vec2 pixel, float frame) {
    pixel += frame * vec2(5.588238, 2.313549);
    return fract(52.9829189 * fract(dot(pixel, vec2(0.06711056, 0.00583715))));
  }
`

/** Short screen-space shadow with a normal bias, distance fade and finite surface thickness. */
export const contactShadowsGlsl = /* glsl */ `
  float s3ContactShadow(highp sampler2D depth, vec3 position, vec3 normal, vec3 sun,
                        float strength, vec2 planes, mat4 projection, float frame) {
    float facing = dot(normal, sun);
    if (strength <= 0.0 || facing <= 0.04) return 1.0;
    float distance = -position.z;
    float reach = clamp(distance * 0.025, 0.12, 0.9);
    vec3 stride = sun * reach / 14.0;
    vec3 ray = position + normal * (0.004 * distance + 0.01) + stride * s3ScreenNoise(gl_FragCoord.xy, frame);
    float thickness = 0.18 + distance * 0.012;
    for (int i = 0; i < 14; i++) {
      ray += stride;
      vec2 uv = s3ProjectView(ray, projection);
      if (any(lessThan(uv, vec2(0.0))) || any(greaterThan(uv, vec2(1.0)))) break;
      float behind = -ray.z - s3ViewDistance(s3DepthAt(depth, uv), planes);
      if (behind > 0.012 && behind < thickness) {
        float fade = (1.0 - smoothstep(28.0, 70.0, distance)) * smoothstep(0.04, 0.25, facing);
        return 1.0 - 0.62 * strength * fade;
      }
    }
    return 1.0;
  }
`
