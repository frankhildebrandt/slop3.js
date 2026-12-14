import { strandSheenGlsl } from 'slop3.js/webgl/strand-sheen'

export const strandSheen = [strandSheenGlsl, /* glsl */ `
  vec3 silk(vec3 normal, vec3 viewDir, vec3 sunDir, float grain, vec3 dye) {
    return s3StrandSheen(normal, vec3(0., 1., 0.), viewDir, sunDir,
                         grain, dye, vec3(1., .92, .79));
  }
`]
