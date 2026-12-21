import { signalTearGlsl } from 'slop3.js/webgl/signal-tear'

/** Keep the same disturbance while the display refreshes faster than the source. */
export const interference = [signalTearGlsl, /* glsl */ `
  vec3 detune(sampler2D image, vec2 uv, float seconds, float amount) {
    return s3SignalTear(image, uv, seconds * 24., 63., amount);
  }
`]
