import { swarmCellsGlsl, fireflyPulseGlsl, fireflyMotionGlsl } from 'slop3.js/webgl/firefly-motion'

export const dance = [swarmCellsGlsl, fireflyPulseGlsl, fireflyMotionGlsl, /* glsl */ `
  vec4 firefly(vec4 swarm, vec3 seed, float time, vec2 ground, float roof) {
    vec2 xz = s3FireflyOrbit(swarm, seed, time);
    float y = s3FireflyHeight(seed, ground, roof, time);
    float pulse = s3FireflyPulse(swarm.xz, time);
    float light = s3FireflyLife(seed, ground.y, y - swarm.y, pulse, time);
    return vec4(xz.x, y, xz.y, light * swarm.w);
  }
`]
