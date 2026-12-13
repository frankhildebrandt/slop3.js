import { checkHabitat, level, type Habitat } from './field-layout.js'

export { weatherShapeWgsl } from './weather-shape.js'

/** Wrap seeds around the viewer. Return view-space corner, opacity/height/twinkle and the original seed. */
export function weatherParticleWgsl(layout: Habitat & { waterline?: number }) {
  checkHabitat(layout)
  const { grid, range, waterline = 0 } = layout
  return /* wgsl */ `
  fn weatherParticle(seed: vec3f, corner: vec2f, index: u32, eye: vec3f, view: mat4x4f,
      kind: f32, time: f32, amount: f32, brightness: f32, wind: vec2f, drift: vec2f,
      origin: vec2f, roof: texture_2d<f32>, heat: texture_2d<f32>, habitat: texture_2d<f32>,
      detail: f32, ambient: vec4f, fireflies: bool) -> mat3x3f {
    let snow = kind == 1.;
    let ash = kind == 2.;
    let ember = kind == 3.;
    let mote = kind == 4.;
    let splash = kind == 5.;
    let hail = kind == 6.;
    let petal = kind == 7.;
    let glimmer = kind == 8.;
    let sparkle = kind == 9.;
    let span = vec3f(${level(range * 2)}, 23., ${level(range * 2)});
    let phase = seed.y * 61. + seed.z * 17.;
    var rate = 13. * mix(.76, 1.22, seed.x);
    if (kind == 0. && detail > 0.) { rate = mix(6.5, 19., seed.x * seed.x) * (.84 + amount * .24); }
    if (snow || ash) { rate = select(1.35, 1.75, ash) * mix(.76, 1.22, seed.x); }
    if (hail) { rate = mix(13., 19., seed.x); }
    if (petal) { rate = mix(.55, 1.25, seed.x); }
    if (glimmer) { rate = mix(3.2, 5.6, seed.x); }
    if (sparkle) { rate = mix(.06, .22, seed.x); }
    var motion = vec3f(drift.x, -time * rate, drift.y);
    if (snow || ash) {
      motion += select(.42, .85, ash) * vec3f(sin(time * 1.65 + seed.x * 80.), 0., cos(time * 1.27 + seed.z * 70.));
      if (detail > 0.) { motion.y += sin(time * 2.1 + seed.y * 27.) * .30; }
    }
    if (detail > 0. && kind < 3.) {
      let gust = sin(time * .81 + seed.z * 14.) * select(.34, select(.89, 1.14, ash), snow || ash);
      motion += vec3f(wind.x, 0., wind.y) * gust;
    }
    if (petal) { motion += vec3f(sin(time * 1.3 + phase) * 1.4, sin(time * 2.3 + phase) * .55, cos(time * .9 + phase) * 1.1); }
    if (sparkle) { motion += vec3f(sin(time * .21 + phase), sin(time * .37 + phase) * .6, cos(time * .17 + phase)) * 1.6; }
    var world = eye + (fract(seed + (motion - eye) / span + .5) - .5) * span;
    var ceiling = textureLoad(roof, vec2i(floor(world.xz) - origin), 0).r;
    var life = 1.;
    let root = eye.xz + (fract(seed.xz - eye.xz / span.xz + .5) - .5) * span.xz;
    if (splash || ember) {
      let cell = vec2i(floor(root) - origin);
      ceiling = textureLoad(roof, cell, 0).r;
      if (splash) {
        let tick = time * mix(1.2, 2.2, seed.z) + seed.y * 57.13;
        let age = fract(tick) * 3.7;
        let angle = seed.y * 301.7 + floor(tick) * 2.37;
        let point = root + (vec2f(cos(angle), sin(angle)) * mix(.09, .25, seed.x) + wind * .08) * age;
        world = vec3f(point.x, ceiling + .023 + max(0., age * (1. - age)) * .66, point.y);
        life = (1. - smoothstep(.61, 1., age)) * smoothstep(0., .075, age) * (1. - smoothstep(6., 13., distance(world, eye)));
      } else {
        let age = fract(time * mix(.24, .56, seed.y) + seed.y * 31.3);
        let swirl = vec2f(sin(age * 4. + seed.x * 33.), cos(age * 4. + seed.z * 28.));
        let point = root + age * (wind * 2.5 + swirl * .71);
        world = vec3f(point.x, ceiling + .08 + age * mix(1.8, 5.1, seed.y), point.y);
        ceiling = textureLoad(roof, vec2i(floor(point) - origin), 0).r;
        life = textureLoad(heat, cell, 0).r * smoothstep(.01, .14, age) * (1. - smoothstep(.55, .95, age));
      }
    }
    if (mote && fireflies) {
      let patchIndex = (index % 64u) * 2u;
      let uv = vec2i(i32(patchIndex % ${grid}u), i32(patchIndex / ${grid}u));
      let swarm = vec4f(textureLoad(habitat, uv, 0).ba, textureLoad(habitat, uv + vec2i(1, 0), 0).ba);
      let angle = seed.y * 301.7 + time * (.34 + seed.x * .43);
      let radius = (.22 + sqrt(seed.z) * 1.19) * select(.68, 1., swarm.w > .6);
      let point = swarm.xz + vec2f(cos(angle), sin(angle)) * radius;
      let cell = vec2i(floor(point) - origin);
      let ground = textureLoad(habitat, cell, 0).rg;
      ceiling = ground.x;
      let height = .38 + .92 * seed.x + .20 * sin(time * 1.3 + seed.y * 57.);
      let headroom = max(.25, textureLoad(roof, cell, 0).r - ceiling - .45);
      world = vec3f(point.x, ceiling + select(height, min(height, headroom), ground.y > .6), point.y);
      let pulse = .5 + .5 * sin(time * mix(1.45, 3.7, seed.z) + seed.y * 53.4);
      life = select(0., .35 + .65 * pulse * pulse, swarm.w > 0. && ground.y > .2 && abs(world.y - swarm.y) < 2.
        && index / 64u < select(4u, 10u, swarm.w > .6));
    } else if (mote) {
      let swirl = vec2f(sin(time * .83 + phase), cos(time * .59 + phase)) * .52;
      let point = eye.xz + (fract(seed.xz + (drift + swirl - eye.xz) / span.xz + .5) - .5) * span.xz;
      ceiling = textureLoad(roof, vec2i(floor(point) - origin), 0).r;
      let age = fract(time * (.17 + abs(ambient.x) * .12) + phase);
      let low = ceiling + .18 + mix(1., 3.7, seed.x) * select(1. - age, age, ambient.x > 0.);
      world = vec3f(point.x, mix(eye.y + (seed.y - .5) * 18. + sin(time * .9 + phase) * .65, low, ambient.y), point.y);
      life = smoothstep(.02, .22, age) * (1. - smoothstep(.68, .98, age));
      if (ambient.z > .5) { life *= 1. - smoothstep(.25, 1.55, abs(ceiling - ${level(waterline)})); }
    }
    if (hail && world.y < ceiling) {
      let since = (ceiling - world.y) / rate;
      let bounce = abs(sin(since * 11.)) * exp(-since * 6.5) * mix(.18, .42, seed.z);
      world = vec3f(world.x + wind.x * since * .7, ceiling + .03 + bounce, world.z + wind.y * since * .7);
      life = 1. - smoothstep(.33, .55, since);
    }
    var p = (view * vec4f(world, 1.)).xyz;
    var axis = normalize((view * vec4f(wind.x * 5., select(-rate, 2.8, ember), wind.y * 5., 0.)).xy + vec2f(.00001));
    var size = vec2f(.018, .37 + amount * .21);
    if (kind == 0. && detail > 0.) { size = vec2f(mix(.005, .014, seed.x), .105 + rate * mix(.013, .019, amount)); }
    if (snow) { size = vec2f(.074, .071); }
    if (ash) { size = vec2f(.057, .115); }
    if (ember) { size = vec2f(.036, .10); }
    if (mote) { size = vec2f(select(.095, .067, fireflies) * ambient.w); }
    if (splash) { size = vec2f(.014, .031); }
    if (hail) { size = vec2f(.05, select(.05, .13, world.y > ceiling + .05)); }
    if (petal) {
      let spin = time * mix(1.4, 3.6, seed.y) + phase;
      axis = vec2f(sin(spin), cos(spin));
      size = vec2f(.11 * mix(.22, 1., abs(cos(time * mix(2., 4.4, seed.z) + phase))), .1485);
    }
    if (glimmer) { size = vec2f(.02, .3); }
    if (sparkle) { size = vec2f(.055); axis = vec2f(0., 1.); }
    size *= mix(.72, 1.23, seed.z);
    let delta = axis * corner.y * size.y + vec2f(-axis.y, axis.x) * corner.x * size.x;
    let edge = abs(world - eye) / (span * .5);
    let fade = 1. - smoothstep(.57, 1., max(edge.x, max(edge.y, edge.z)));
    let above = select(smoothstep(.02, .65, world.y - ceiling), step(ceiling, world.y), splash || kind >= 6.);
    let opacity = fade * smoothstep(.34, 1.8, -p.z) * above * amount * life * select(brightness, 1., sparkle || glimmer);
    let twinkle = pow(max(sin(time * mix(2.5, 7., seed.x) + phase), 0.), 10.);
    return mat3x3f(p + vec3f(delta, 0.), vec3f(opacity, world.y, twinkle), seed);
  }
`
}
