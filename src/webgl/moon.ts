export { skyNoiseGlsl } from './sky-noise.js'

/** Prepend skyNoiseGlsl. Use unit view and moon directions. Phase 0 is new, 0.5 is full. */
export const moonGlsl = /* glsl */ `
  vec3 s3Moon(vec3 ray, vec3 moon, float phaseTurns, float halo, float copper, float visibility, float detail) {
    float facing = dot(ray, moon);
    if (facing < 0.88 || moon.y <= 0.0) return vec3(0.0);
    vec3 light = vec3(0.0);
    if (halo > 0.01) {
      float radius = acos(clamp(facing, 0.0, 1.0));
      float ring = exp(-abs(radius - 0.292) * 90.0);
      float outer = exp(-abs(radius - 0.323) * 27.0) * 0.28;
      light += (vec3(0.22, 0.43, 0.73) * (ring + outer) + vec3(0.25, 0.13, 0.085) * exp(-abs(radius - 0.278) * 118.0)) * halo;
    }
    float size = mix(0.027, 0.051, copper);
    if (facing > 0.998) {
      vec3 axis = abs(moon.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(0.0, 0.0, 1.0);
      vec3 right = normalize(cross(axis, moon));
      vec2 uv = vec2(dot(ray, right), dot(ray, cross(moon, right))) / size;
      float radius = length(uv);
      float disk = 1.0 - smoothstep(0.93, 1.0, radius);
      float phase = phaseTurns * 6.2831853;
      vec3 sphere = vec3(uv, sqrt(max(0.0, 1.0 - radius * radius)));
      float lit = smoothstep(-0.045, 0.20, dot(sphere, vec3(sin(phase), 0.06, -cos(phase))));
      lit = mix(0.06 + lit * 0.94, 1.0, max(halo, copper));
      float relief = mix(0.48, 1.0, s3CloudShape(uv * 3.0 + 4.5, detail));
      if (detail > 0.0) relief *= .85 + s3CloudShape(uv * 12.2 - 6.5, detail) * .28;
      light += mix(vec3(0.82, 0.91, 1.14), vec3(1.46, 0.29, 0.075), copper) * disk * lit * relief;
    }
    light += copper * vec3(0.22, 0.035, 0.014) * pow(facing, 85.0);
    return light * smoothstep(0.015, 0.16, moon.y) * visibility;
  }
`
