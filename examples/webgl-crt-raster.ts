import { crtRasterGlsl } from 'slop3.js/webgl/crt-raster'

/** Pack width, height, picture and glow from crtPower into power. Sample a linear texture with clamped edges. */
export const monitor = [crtRasterGlsl, /* glsl */ `
  vec3 drawMonitor(sampler2D feed, vec2 uv, vec4 power, float rows, float seconds) {
    vec2 sampleUv = s3CrtUv(uv, power.xy);
    vec3 picture = texture(feed, sampleUv).rgb;
    return s3CrtRaster(picture, uv, power, vec3(.6, 1.3, 1.2), rows, seconds);
  }
`]
