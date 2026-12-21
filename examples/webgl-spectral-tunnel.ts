import { spectralTunnelGlsl } from 'slop3.js/webgl/spectral-tunnel'

/** Offset each ring along the camera axis. The caller supplies one audio band per ring and a shared pulse. */
export const tunnel = [spectralTunnelGlsl, /* glsl */ `
  vec3 filament(float angle, float offset, float seconds, float band, float pulse) {
    float depth = fract(offset + seconds * .144);
    return s3SpectralTunnel(angle, depth, seconds, band, pulse);
  }
`]
