import { tangentFrameGlsl, tangentNormalGlsl } from 'slop3.js/webgl/tangent-normal'

export const enamel = [tangentFrameGlsl, tangentNormalGlsl, /* glsl */ `
  vec3 glazeNormal(vec3 point, vec3 normal, vec2 uv, vec2 encoded, vec2 detail) {
    mat3 frame = s3TangentFrame(dFdx(uv), dFdy(uv), dFdx(point), dFdy(point), normal);
    vec3 perturbed = frame * s3TangentNormal(encoded, detail, 1.);
    return dot(perturbed, perturbed) > 0. ? normalize(perturbed) : normal;
  }
`]
