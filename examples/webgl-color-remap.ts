import { recolorGlsl } from 'slop3.js/webgl/color-remap'

export const recolor = [recolorGlsl, /* glsl */ `
  vec3 glaze(vec3 enamel, vec3 selected) {
    vec3 reference = vec3(.55, .22, .08);
    return s3Recolor(enamel, selected / reference, selected);
  }
`]
