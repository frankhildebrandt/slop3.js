export { skyNoiseWgsl } from './sky-noise.js'
export { skyCellsWgsl } from './sky-cells.js'

/** Six animated sky layers. Include skyNoiseWgsl plus skyCellsWgsl or starfieldWgsl once. */
export const skyVeilsWgsl = /* wgsl */ `
  fn skyVeil(ray: vec3f, point: vec2f, heading: vec2f, kind: i32, time: f32, variant: f32, detail: f32) -> vec3f {
    let forward = dot(ray.xz, heading);
    let side = dot(ray.xz, vec2f(-heading.y, heading.x));
    if (kind == 0) {
      let bands = vec2f(side * 4.1 - forward * 1.42 + time * .026, ray.y * 15.8 + variant * 11.);
      let braid = skyCloud(bands + vec2f(0., 1.2 * sin(side * 6.2 - time * .055)), detail);
      let rim = .22 + sin(side * 2.9 + forward + variant * 5.) * .098;
      let veil = smoothstep(.34, .70, braid) * exp(-abs(ray.y - rim) * 8.9);
      return mix(vec3f(.16, .10, .35), vec3f(.12, .46, .29), smoothstep(.16, .34, ray.y + braid * .14)) * veil * 1.24;
    }
    if (kind == 1) {
      let p = vec2f(side * 4. + forward * .91 + time * .016, ray.y * 12.3 + variant * 7.);
      let curls = skyCloud(p + vec2f(0., sin(side * 6.4 + forward) * .94), detail);
      let arc = exp(-pow(abs(ray.y - .32 + forward * .13) * 4.8, 2.));
      let pearl = mix(vec3f(1.11, .37, .60), vec3f(.29, .85, 1.), .5 + .5 * sin(curls * 17. + side * 5.));
      return pearl * arc * smoothstep(.48, .70, curls) * (.17 + .36 * smoothstep(.66, .92, curls));
    }
    if (kind == 2) {
      let p = vec2f(side * 3.4 + forward, ray.y * 7.3 + variant * 13.);
      let curls = skyCloud(p + vec2f(sin(ray.y * 9. + time * .025) * .49, time * .008), detail);
      let arc = exp(-pow(abs(ray.y - .28 + side * .19) * 3.9, 2.));
      let gas = mix(vec3f(.27, .12, .63), vec3f(.22, .67, .77), smoothstep(.42, .77, curls));
      let globules = skyStars(point * 114. + vec2f(variant * 43.), .83);
      return arc * smoothstep(.29, .76, curls) * (gas * .65 + vec3f(.71, .77, 1.02) * globules * .44);
    }
    if (kind == 3 || kind == 4) {
      let night = select(0., 1., kind == 4);
      let stream = vec2f(side * 4.7 + forward * 1.4 + time * .046, ray.y * 16. - time * .012 + variant * 20.);
      let folds = skyCloud(stream + vec2f(0., 1.3 * sin(side * 7.4 + time * .07)), detail);
      let middle = .18 + sin(side * 4. + variant * 9.) * .047 + forward * .053;
      let ramp = exp(-abs(ray.y - middle) * 10.5);
      let plume = smoothstep(.39, .75, folds) * ramp;
      let base = mix(vec3f(.65, .20, .037), vec3f(.41, .075, .022), night);
      let edges = mix(vec3f(.55, .69, .14), vec3f(.32, .47, .073), night);
      return mix(base, edges, smoothstep(.12, .24, ray.y + (folds - .5) * .20)) * (plume * (.88 + night * .49) + .17 * ramp);
    }
    if (kind == 5) {
      let band = exp(-pow(abs(ray.y - .27 - forward * .12) * 4.8, 2.));
      let waves = vec2f(side * 4.2 + time * .012, ray.y * 26. + forward * 1.4 + variant * 22.);
      let filaments = skyCloud(waves + vec2f(0., 1.3 * sin(side * 6. + time * .035)), detail);
      return vec3f(.06, .27, .49) * smoothstep(.34, .73, filaments) * band;
    }
    return vec3f(0.);
  }
`
