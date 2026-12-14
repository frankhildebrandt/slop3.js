import { viewDepthGlsl, indirectLightGlsl, bounceCompositeGlsl } from 'slop3.js/webgl/indirect-light'

export const bounce = [viewDepthGlsl, indirectLightGlsl, bounceCompositeGlsl, /* glsl */ `
  vec3 reflectedLight(highp sampler2D image, highp sampler2D depth, vec2 uv, vec3 point,
                      vec3 normal, mat4 lens, vec2 jitter, float strength) {
    vec2 viewport = vec2(textureSize(image, 0));
    vec3 light = s3GatherLight(image, depth, uv, point, normal, viewport,
                              inverse(lens), lens[1][1], 3.2, jitter);
    return s3BounceComposite(texture(image, uv).rgb, light, strength, 1.);
  }
`]
