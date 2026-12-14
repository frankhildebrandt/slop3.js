import { waterBodyGlsl, waterOpacityGlsl } from 'slop3.js/webgl/water-absorption'

export const absorption = [waterBodyGlsl, waterOpacityGlsl, /* glsl */ `
  vec4 lagoonWater(float depth, float facing, float fresnel) {
    float path = s3WaterTravel(depth, facing);
    vec3 tint = vec3(.06, .82, .65);
    vec3 body = s3WaterBody(tint, smoothstep(4., 15., depth), 0., path, 1.);
    return vec4(body, s3WaterOpacity(path, fresnel));
  }
`]
