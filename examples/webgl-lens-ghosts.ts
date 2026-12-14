import { flareBrightGlsl, lensGhostsGlsl } from 'slop3.js/webgl/lens-ghosts'

export const highlights = [flareBrightGlsl, /* glsl */ `
  vec3 flareSource(vec3 hdr) {
    return s3FlareBright(hdr, 3.);
  }
`]

export const reflections = [lensGhostsGlsl, /* glsl */ `
  vec3 ghosts(sampler2D bright, vec2 uv, float strength) {
    return s3LensGhosts(bright, uv) * strength;
  }
`]
