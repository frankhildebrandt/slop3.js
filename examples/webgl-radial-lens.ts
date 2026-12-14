import { lensShiftGlsl, vignetteGlsl } from 'slop3.js/webgl/radial-lens'

export const optics = [lensShiftGlsl, vignetteGlsl, /* glsl */ `
  vec3 windowEdges(sampler2D image, vec2 uv, float aspect, float amount) {
    vec2 d = s3LensShift(uv, .036 * amount);
    vec3 color = vec3(texture(image, uv + d).r, texture(image, uv).g,
                      texture(image, uv - d).b);
    return color * s3Vignette(uv, aspect, amount);
  }
`]
