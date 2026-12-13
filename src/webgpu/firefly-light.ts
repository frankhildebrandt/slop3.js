import { checkHabitat, level, type Habitat } from './field-layout.js'

/** Accumulate the four nearest cells of a pulsing light field on a world-space surface. */
export function swarmGlowWgsl(layout: Habitat) {
  checkHabitat(layout)
  const { grid, range } = layout
  return /* wgsl */ `
  fn swarmGlow(p: vec3f, normal: vec3f, eye: vec3f, origin: vec2f, time: f32, strength: f32, habitat: texture_2d<f32>) -> vec3f {
    let span = vec3f(${level(range)}, 11.5, ${level(range)});
    if (strength <= 0. || any(abs(p - eye) >= span)) { return vec3f(0.); }
    let near = vec2i(floor(p.xz / 7. - .5) - origin);
    var light = 0.;
    for (var i = 0; i < 4; i++) {
      let cell = near + vec2i(i % 2, i / 2);
      if (any(cell < vec2i(0)) || any(cell >= vec2i(8))) { continue; }
      let index = (cell.y * 8 + cell.x) * 2;
      let tile = vec2i(index % ${grid}, index / ${grid});
      let swarm = vec4f(textureLoad(habitat, tile, 0).ba, textureLoad(habitat, tile + vec2i(1, 0), 0).ba);
      if (swarm.w <= 0.) { continue; }
      let delta = swarm.xyz - p;
      let radius = select(1.65, 2.85, swarm.w > .6);
      let sq = dot(delta, delta);
      let falloff = max(0., 1. - sq / (radius * radius));
      let facing = max(0., dot(delta, normal)) * inverseSqrt(max(.10, sq));
      let d = abs(swarm.xyz - eye) / span;
      let fade = 1. - smoothstep(.57, 1., max(max(d.x, d.y), d.z));
      let pulse = .62 + .18 * sin(time * 2.36 + dot(swarm.xz, vec2f(.63, .94)))
        + .20 * sin(time * 3.81 + dot(swarm.xz, vec2f(.82, -.51)));
      light += swarm.w * falloff * falloff * facing * pulse * fade;
    }
    return vec3f(.58, 1., .14) * light * strength * .42;
  }
`
}
