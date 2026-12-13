import { relief } from '../../../examples/webgpu-parallax.js'
import { architecture } from './architecture.js'
import { brazier } from './brazier.js'
import { texture } from './stone.js'

const fragment = [architecture, brazier, ...relief, /* wgsl */ `
  @group(0) @binding(1) var atlas: texture_2d<f32>;
  @group(0) @binding(2) var linear: sampler;

  fn map(p: vec3f) -> vec2f {
    let r = length(p.xz);
    let rim = abs(p.y - 1.2) - .073;
    let bowl = max(abs(p.y - 1.) - .24, r - .25 - p.y * .72);
    let band = max(rim, r - 1.21);
    let stem = max(p.y - .79, r - .57);
    let lower = max(p.y - .22, r - 1.84);
    let upper = max(p.y - .42, r - 1.39);
    var hit = vec2f(p.y, 0.);
    hit = nearest(hit, vec2f(min(lower, upper), 1.));
    hit = nearest(hit, vec2f(min(min(bowl, stem), band), 2.));
    let q = vec3f(abs(p.x) - 3.8, p.y, p.z - round(p.z / 3.8) * 3.8);
    let pillar = box(q, vec3f(.54, 20., .54));
    let cap = box(q, vec3f(.78, .86, .78));
    let detail = max(abs(q.y - 1.03) - .052, pillar - .14);
    hit = nearest(hit, vec2f(min(cap, min(detail, pillar)) - .026, 3.));
    let ring = abs(length(p.xy - vec2f(0., 3.4)) - 2.74);
    let gate = max(abs(p.z - 5.1) - .28, ring - .26);
    hit = nearest(hit, vec2f(gate, 4.));
    return nearest(hit, vec2f(min(5.6 - p.z, 6.8 - abs(p.x)), 5.));
  }

  fn stone(p: vec3f, rel: vec3f, n: vec3f, id: f32) -> vec3f {
    var uv = select(p.xy, p.zy, abs(n.x) > .6);
    if (abs(n.y) > .64) { uv = p.xz; }
    let coord = paving(uv / 3.8, rel, n, u.knobs.y, atlas, linear);
    let surface = textureSampleLevel(atlas, linear, coord, 0.);
    let dx = textureSampleLevel(atlas, linear, coord, 0., vec2i(1, 0)).a - surface.a;
    let dy = textureSampleLevel(atlas, linear, coord, 0., vec2i(0, 1)).a - surface.a;
    let grain = grit(uv * 5.2);
    let rock = surface.rgb * (.42 + .82 * grain) * (1. + (3. * dy - 2. * dx) * u.knobs.y);
    let gold = vec3f(.91, .54, .12) * (.51 + .55 * grain);
    let brass = id == 2. || id == 4. || (id == 3. && abs(p.y - 1.03) < .054);
    return select(rock, gold, brass);
  }

  fn carving(p: vec3f, id: f32) -> vec3f {
    let q = p.xy - vec2f(0., 3.4);
    let radius = length(q);
    let angle = atan2(q.y, q.x);
    let glyphs = .5 + .5 * cos(angle * 52.);
    let ring = abs(radius - 2.74);
    if (id == 4.) {
      let notch = max(abs(ring - .055) - .039, .27 - glyphs);
      let fire = 1. - smoothstep(.005, .024, min(notch, abs(ring - .18)));
      return vec3f(3.1, .49, .032) * fire;
    }
    if (id == 5.) {
      let shaft = abs(fract(p.x * .84) - .5);
      let window = (1. - smoothstep(.042, .063, shaft)) * smoothstep(.0, 4., p.y);
      return vec3f(.06, .84, 1.45) * window * smoothstep(3.36, 3.44, abs(p.x));
    }
    if (id == 2.) {
      let band = 1. - smoothstep(.018, .042, abs(p.y - 1.11));
      let diamonds = abs(sin(atan2(p.z, p.x) * 16.)) + abs(p.y - .94) * 7.;
      return vec3f(2.1, .34, .013) * (band + 1. - smoothstep(.51, .61, diamonds));
    }
    return vec3f(0.);
  }

  @fragment fn fragment(@builtin(position) frag: vec4f) -> @location(0) vec4f {
    let st = screen(frag.xy);
    let low = select(0., 1., u.focus == 2.);
    let eye = vec3f((u.travel - .5) * 2.4 + .85 * u.look.x, 2.23 - low * .92 + .28 * u.look.y, -6.2 + (u.travel - .5) * 2.);
    let ray = normalize(vec3f(st * 1.32 - vec2f(eye.x / -eye.z, .032 + low * .11), 1.));
    let hit = trace(eye, ray);
    let p = eye + ray * hit.x;
    let n = face(p, hit.x);
    let albedo = stone(p, p - eye, n, hit.y);
    let plane = (eye.z / -ray.z);
    let fire = (eye + plane * ray).xy - vec2f(0., 1.27);
    let strength = (.45 + .94 * u.knobs.x) * (.95 + .07 * sin(u.time * 8.) + .03 * sin(u.time * 13.9));
    let delta = vec3f(0., 1.84 + .58 * u.knobs.x, 0.) - p;
    let diffuse = .08 + .92 * saturate(dot(n, normalize(delta)));
    let metal = select(.003, .46, hit.y == 2. || hit.y == 4.);
    let highlight = pow(saturate(dot(reflect(ray, n), normalize(delta))), 16.);
    let warm = vec3f(2.3, .57, .106) * strength * (diffuse + 3. * metal * highlight) / (.87 + dot(delta, delta));
    let cool = vec3f(.012, .12, .22) * smoothstep(2.2, 6.2, abs(p.x)) * (.47 + .53 * n.y);
    let recess = .2 + .8 * saturate(map(p + n * .43).x * 2.3);
    var color = albedo * (warm + cool + vec3f(.009, .006, .016)) * recess + carving(p, hit.y);
    if (hit.x > plane) {
      color = chimney(fire, color);
      color += combustion(fire);
      color += vec3f(.68, .12, .003) * exp(-length(fire - vec2f(0., .75)) * 1.52) * strength;
    }
    color += vec3f(.33, .062, .003) * exp(-length(fire - vec2f(0., .84)) * 1.49) * strength;
    color += cinders(fire);
    return finish(film(color * 1.42), frag.xy);
  }
`].join('\n')

export default { fragment, texture }
