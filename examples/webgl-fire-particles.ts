import { fireParticleGlsl, fireColorGlsl } from 'slop3.js/webgl/fire-particles'

export const sparks = [fireParticleGlsl, fireColorGlsl, /* glsl */ `
  S3FireParticle spark(float seed, float seconds) {
    return s3FireParticle(seed, seed * 6.2831853, 2., .28, seconds);
  }

  vec4 sparkColor(vec2 point, float life, float seed) {
    return s3FireColor(point, life, 2., seed, vec3(1.));
  }
`]
