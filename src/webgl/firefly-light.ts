export { swarmCellsGlsl, fireflyPulseGlsl } from './firefly-motion.js'

/** Irradiance from one swarm with a squared radial falloff, cosine response and camera fade. */
export const fireflyGlowGlsl = /* glsl */ `
  float s3FireflyFade(vec3 point, vec3 eye, vec2 reach) {
    vec3 delta = abs(point - eye);
    float edge = max(max(delta.x, delta.z) / reach.x, delta.y / reach.y);
    return 1.0 - smoothstep(.57, 1.0, edge);
  }

  float s3FireflyGlow(vec4 swarm, vec3 point, vec3 normal, vec3 eye, vec2 reach, float time) {
    if (swarm.w <= 0.0) return 0.0;
    vec3 delta = swarm.xyz - point;
    float radius = mix(1.65, 2.85, step(.6, swarm.w));
    float distanceSq = dot(delta, delta);
    float falloff = max(0.0, 1.0 - distanceSq / (radius * radius));
    float facing = max(0.0, dot(delta, normal)) * inversesqrt(max(.10, distanceSq));
    return swarm.w * falloff * falloff * facing * s3FireflyPulse(swarm.xz, time) * s3FireflyFade(swarm.xyz, eye, reach);
  }
`

/** Only the nearest edge on either axis can contribute when the radius fits in half a cell. */
export const fireflyLightGlsl = /* glsl */ `
  vec3 s3FireflyLight(highp sampler2D habitat, vec3 point, vec3 normal, vec3 eye, vec2 reach,
                      vec2 origin, int side, float width, float time, float strength) {
    if (strength <= 0.0 || s3FireflyFade(point, eye, reach) <= 0.0) return vec3(0.0);
    vec2 grid = point.xz / width;
    ivec2 cell = ivec2(floor(grid) - origin);
    ivec2 stepTo = ivec2(step(.5, fract(grid)) * 2.0 - 1.0);
    vec4 a = s3SwarmCell(habitat, cell, side);
    vec4 b = s3SwarmCell(habitat, cell + ivec2(stepTo.x, 0), side);
    vec4 c = s3SwarmCell(habitat, cell + ivec2(0, stepTo.y), side);
    vec4 d = s3SwarmCell(habitat, cell + stepTo, side);
    float glow = s3FireflyGlow(a, point, normal, eye, reach, time)
      + s3FireflyGlow(b, point, normal, eye, reach, time)
      + s3FireflyGlow(c, point, normal, eye, reach, time)
      + s3FireflyGlow(d, point, normal, eye, reach, time);
    return vec3(.58, 1.0, .14) * glow * strength * .42;
  }
`
