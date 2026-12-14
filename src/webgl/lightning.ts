export { skyNoiseGlsl } from './sky-noise.js'

/** Prepend skyNoiseGlsl. Draw a branching bolt along a unit XZ heading in a fragment shader. */
export const lightningGlsl = /* glsl */ `
  float s3Bolt(vec3 ray, vec2 heading, float detail) {
    float side = ray.x * heading.y - ray.z * heading.x;
    float forward = dot(ray.xz, heading);
    float high = ray.y;
    float path = (s3Noise(vec2(high * 67.0, 6.2)) - 0.5) * 0.043 + sin(high * 37.0) * 0.011;
    float end = smoothstep(0.015, 0.08, high) * (1.0 - smoothstep(0.36, 0.48, high));
    float antialias = fwidth(side) * 1.3;
    float core = 1.0 - smoothstep(0.001, max(0.002, antialias), abs(side - path));
    float branch = abs(side - path - (0.27 - high) * 0.28);
    float fork = (1.0 - smoothstep(0.0006, max(0.002, antialias), branch)) *
      smoothstep(0.1, 0.16, high) * (1.0 - smoothstep(0.25, 0.27, high));
    float structure = core + fork * .37;
    if (detail > 0.0) {
      float glow = exp(-abs(side - path) * 188.0);
      float path2 = path + (high - .34) * .21 + (s3Noise(vec2(high * 111.0, 19.0)) - .5) * .013;
      float offshoot = (1.0 - smoothstep(.0007, max(.0023, antialias), abs(side - path2))) *
        smoothstep(.16, .19, high) * (1.0 - smoothstep(.31, .34, high));
      structure += glow * .25 + offshoot * .44;
    }
    return structure * end * smoothstep(0.65, 0.8, forward);
  }
`

/** Light up a bank of clouds along a unit XZ heading. Sheet, flash and cloudiness range from zero to one. */
export const sheetGlowGlsl = /* glsl */ `
  vec3 s3SheetGlow(vec3 ray, vec2 heading, float sheet, float flash, float cloudiness) {
    if (sheet < .01 || flash < .01) return vec3(0.0);
    float forward = dot(normalize(ray.xz + vec2(1e-4)), heading);
    float bank = exp(-max(ray.y, 0.0) * 7.5) * smoothstep(-.02, .04, ray.y);
    float spread = smoothstep(-.1, .85, forward);
    return vec3(.86, .66, 1.12) * bank * spread * (.35 + cloudiness) * flash * sheet * 2.2;
  }
`
