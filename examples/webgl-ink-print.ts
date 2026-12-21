import { skyNoiseGlsl, inkPrintGlsl } from 'slop3.js/webgl/ink-print'

/** Sample display RGB from a clamped page. The paper stays still when the red plate moves. */
export const newsprint = [skyNoiseGlsl, inkPrintGlsl, /* glsl */ `
  vec3 printSheet(sampler2D page, vec2 uv, float amount, float pulse) {
    vec2 slip = vec2(1.5 + 5. * pulse, .85);
    return s3InkPrint(page, uv, gl_FragCoord.xy, slip, amount);
  }
`]
