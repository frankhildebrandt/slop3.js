import { sharpenGlsl } from 'slop3.js/webgl/sharpen'

export const sharpness = [sharpenGlsl, /* glsl */ `
  vec3 crisp(sampler2D image, vec2 uv, float amount) {
    vec2 pixel = 1. / vec2(textureSize(image, 0));
    vec3 c = texture(image, uv).rgb;
    vec3 n = texture(image, uv + vec2(0., pixel.y)).rgb;
    vec3 s = texture(image, uv - vec2(0., pixel.y)).rgb;
    vec3 e = texture(image, uv + vec2(pixel.x, 0.)).rgb;
    vec3 w = texture(image, uv - vec2(pixel.x, 0.)).rgb;
    return mix(c, s3Sharpen(c, n, s, e, w, amount), amount);
  }
`]
