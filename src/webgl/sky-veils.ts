export { skyNoiseGlsl, starfieldGlsl } from './starfield.js'

/** Six bands of iridescent or luminous clouds. Use individual bands for a custom sky selector. */
export const skyVeilsGlsl = /* glsl */ `
  float s3VeilStars(vec2 point, float variant) {
    return s3Star(point * 114.0 + variant * 43.0, .83);
  }

  vec3 s3SpectralVeil(vec3 ray, float side, float forward, float clock, float variant, float detail) {
    float height = ray.y;
    vec2 bands = vec2(side * 4.1 - forward * 1.42 + clock * .026, height * 15.8 + variant * 11.0);
    float braid = s3CloudShape(bands + vec2(0.0, 1.2 * sin(side * 6.2 - clock * .055)), detail);
    float rim = .22 + sin(side * 2.9 + forward + variant * 5.0) * .098;
    float veil = smoothstep(.34, .70, braid) * exp(-abs(height - rim) * 8.9);
    vec3 spectral = mix(vec3(.16, .10, .35), vec3(.12, .46, .29), smoothstep(.16, .34, height + braid * .14));
    return spectral * veil * 1.24;
  }

  vec3 s3PearlVeil(vec3 ray, float side, float forward, float clock, float variant, float detail) {
    vec2 p = vec2(side * 4.0 + forward * .91, ray.y * 12.3) + vec2(clock * .016, variant * 7.0);
    float tendrils = s3CloudShape(p + vec2(0.0, sin(side * 6.4 + forward) * .94), detail);
    float delta = (ray.y - .32 + forward * .13) * 4.8;
    float arc = exp(-delta * delta);
    float rainbow = .5 + .5 * sin(tendrils * 17.0 + side * 5.0);
    vec3 pearl = mix(vec3(1.11, .37, .60), vec3(.29, .85, 1.0), rainbow);
    return pearl * arc * smoothstep(.48, .70, tendrils) * (.17 + .36 * smoothstep(.66, .92, tendrils));
  }

  vec3 s3SporeVeil(vec3 ray, float globules, float side, float forward, float clock, float variant, float detail) {
    vec2 p = vec2(side * 3.4 + forward, ray.y * 7.3 + variant * 13.0);
    float curls = s3CloudShape(p + vec2(sin(ray.y * 9.0 + clock * .025) * .49, clock * .008), detail);
    float delta = (ray.y - .28 + side * .19) * 3.9;
    float arc = exp(-delta * delta);
    vec3 gas = mix(vec3(.27, .12, .63), vec3(.22, .67, .77), smoothstep(.42, .77, curls));
    return arc * smoothstep(.29, .76, curls) * (gas * .65 + vec3(.71, .77, 1.02) * globules * .44);
  }

  vec3 s3ThermalVeil(vec3 ray, float side, float forward, float clock, float variant, float detail, float night) {
    vec2 stream = vec2(side * 4.7 + forward * 1.4 + clock * .046, ray.y * 16.0 - clock * .012 + variant * 20.0);
    float folds = s3CloudShape(stream + vec2(0.0, 1.3 * sin(side * 7.4 + clock * .07)), detail);
    float middle = 0.18 + sin(side * 4.0 + variant * 9.0) * .047 + forward * .053;
    float ramp = exp(-abs(ray.y - middle) * 10.5);
    float plume = smoothstep(.39, .75, folds) * ramp;
    vec3 base = mix(vec3(.65, .20, .037), vec3(.41, .075, .022), night);
    vec3 edges = mix(vec3(.55, .69, .14), vec3(.32, .47, .073), night);
    float edge = smoothstep(.12, .24, ray.y + (folds - .5) * .20);
    return mix(base, edges, edge) * (plume * (0.88 + night * .49) + .17 * ramp);
  }

  vec3 s3LuminousVeil(vec3 ray, float side, float forward, float clock, float variant, float detail) {
    float delta = (ray.y - 0.27 - forward * 0.12) * 4.8;
    float band = exp(-delta * delta);
    vec2 waves = vec2(side * 4.2, ray.y * 26.0 + forward * 1.4) + vec2(clock * 0.012, variant * 22.0);
    float filaments = s3CloudShape(waves + vec2(0.0, 1.3 * sin(side * 6.0 + clock * 0.035)), detail);
    return vec3(0.06, 0.27, 0.49) * smoothstep(0.34, 0.73, filaments) * band;
  }

  vec3 s3SkyVeil(vec3 ray, vec2 point, vec2 heading, int kind, float clock, float variant, float detail) {
    float forward = dot(ray.xz, heading);
    float side = dot(ray.xz, vec2(-heading.y, heading.x));
    if (kind == 0) return s3SpectralVeil(ray, side, forward, clock, variant, detail);
    if (kind == 1) return s3PearlVeil(ray, side, forward, clock, variant, detail);
    if (kind == 2) return s3SporeVeil(ray, s3VeilStars(point, variant), side, forward, clock, variant, detail);
    if (kind == 3 || kind == 4) return s3ThermalVeil(ray, side, forward, clock, variant, detail, float(kind == 4));
    if (kind == 5) return s3LuminousVeil(ray, side, forward, clock, variant, detail);
    return vec3(0.);
  }
`
