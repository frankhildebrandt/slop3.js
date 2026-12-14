import { torchFlameGlsl, torchGlowGlsl } from 'slop3.js/webgl/torch-flame'

export const flame = [torchFlameGlsl, torchGlowGlsl, /* glsl */ `
  vec3 wick(vec2 uv, float seconds, float seed) {
    vec4 fire = s3TorchFlame(uv, seconds, seed);
    vec4 glow = s3TorchGlow((uv - .5) * .44 + .5, seconds, seed);
    return fire.rgb * fire.a + glow.rgb * glow.a;
  }
`]
