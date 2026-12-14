import { shutterTravelGlsl, motionBlurGlsl } from 'slop3.js/webgl/motion-blur'

export const shutter = [shutterTravelGlsl, motionBlurGlsl, /* glsl */ `
  vec3 speedBlur(highp sampler2D image, vec2 uv, vec2 last, vec2 viewport, float exposure, float jitter) {
    vec3 move = s3ShutterTravel(uv, last, viewport, exposure);
    if (last.x < -.5 || move.z < .0006) return texture(image, uv).rgb;
    vec2 travel = move.xy * min(1., .06 / move.z);
    return s3MotionBlur(image, uv, travel, jitter);
  }
`]
