import { viewDepthGlsl, screenNoiseGlsl, contactShadowsGlsl } from 'slop3.js/webgl/contact-shadows'

export const contact = [viewDepthGlsl, screenNoiseGlsl, contactShadowsGlsl, /* glsl */ `
  float stoneShadow(highp sampler2D depth, vec3 point, vec3 normal, vec3 sun,
                    vec2 planes, mat4 lens, float frame) {
    return s3ContactShadow(depth, point, normal, sun, 1., planes, lens, frame);
  }
`]
