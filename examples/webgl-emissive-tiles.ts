import { flowEmissionGlsl, flickerEmissionGlsl } from 'slop3.js/webgl/emissive-tiles'

export const embers = [flowEmissionGlsl, flickerEmissionGlsl, /* glsl */ `
  vec3 furnace(vec2 uv, float time, float heat) {
    vec3 flow = s3FlowEmission(vec3(1.), uv, vec3(.0, .0, .48), time, heat);
    return flow * s3FlickerEmission(uv, vec3(.5, .0, .48), time);
  }
`]
