export { skyNoiseGlsl } from './sky-noise.js'

/** Prepend skyNoiseGlsl. Keep fibers fixed in paper space and slip the red plate in source texels. */
export const inkPrintGlsl = /* glsl */ `
  vec3 s3InkPrint(sampler2D page, vec2 uv, vec2 pixel, vec2 slip, float amount) {
    float tooth = s3Hash(pixel);
    float fiber = s3Noise(pixel * vec2(.23, .42));
    float cloud = s3Noise(pixel * .032);
    vec2 texel = 1. / vec2(textureSize(page, 0));
    vec2 pos = uv + (vec2(fiber, tooth) - .5) * texel * (1.28 * amount);
    vec3 rgb = texture(page, pos).rgb;
    float red = texture(page, pos + texel * slip).r;
    rgb.r = mix(rgb.r, red, .48 * amount);
    float pressure = .37 * tooth + .45 * fiber + .18 * cloud;
    float dots = sin(.87 * pixel.x + .34 * pixel.y) * sin(.87 * pixel.y - .34 * pixel.x);
    float warm = smoothstep(.02, .85, rgb.r - rgb.b);
    vec3 ink = rgb * (1. - .11 * warm * smoothstep(.32, .94, dots)) + .21 * (pressure - .5);
    vec3 fleck = mix(vec3(.99, .865, .676), vec3(.082, .07, .054), step(.68, rgb.g));
    ink = mix(ink, fleck, .86 * smoothstep(.74, .89, pressure));
    return mix(rgb, clamp(ink, 0., 1.), amount);
  }
`
