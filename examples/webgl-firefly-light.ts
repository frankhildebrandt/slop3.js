import { swarmCellsGlsl, fireflyPulseGlsl, fireflyGlowGlsl, fireflyLightGlsl } from 'slop3.js/webgl/firefly-light'

export const luminescence = [swarmCellsGlsl, fireflyPulseGlsl, fireflyGlowGlsl, fireflyLightGlsl, /* glsl */ `
  float glow(vec4 swarm, vec3 point, vec3 eye, float time) {
    return s3FireflyGlow(swarm, point, vec3(0.,1.,0.), eye, vec2(18.,12.), time);
  }

  vec3 meadowLight(highp sampler2D habitat, vec3 point, vec3 normal, vec3 eye, float time) {
    return s3FireflyLight(habitat, point, normal, eye, vec2(18.,12.), vec2(-4.), 8, 7., time, 1.);
  }
`]
