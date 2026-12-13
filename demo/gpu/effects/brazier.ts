import { fire } from '../../../examples/webgpu-flame-smoke.js'

export const brazier = [...fire, /* wgsl */ `
  fn combustion(p: vec2f) -> vec3f {
    let heat = .24 + u.knobs.x;
    let uv = p / vec2f(1.92, heat * 3.1) + vec2f(.5, .11);
    var light = burning(uv, u.time * .85, 0.);
    for (var i = -2; i <= 2; i++) {
      let lane = f32(i);
      let q = (p - vec2f(.35 * lane, .0)) / vec2f(.78, heat * (3.5 - .88 * abs(lane)));
      let point = vec2f(q.x - q.y * .2 * sin(u.time * 1.8 + lane * 3. + q.y * 7.), q.y);
      let tongue = torchFlame(point + vec2f(.5, .09), u.time * .9, 3.6 * lane + 11.);
      light += tongue.rgb * tongue.rgb * tongue.a * (1. - smoothstep(.68, .98, q.y));
    }
    let edge = 1. - smoothstep(.69, 1., uv.y);
    return light * vec3f(1.75, .47, .066) * edge * smoothstep(-.24, .02, p.y);
  }

  fn chimney(p: vec2f, behind: vec3f) -> vec3f {
    let identity = mat4x4f(vec4f(1,0,0,0), vec4f(0,1,0,0), vec4f(0,0,1,0), vec4f(0,0,0,1));
    var color = behind;
    for (var i = 0; i < 9; i++) {
      let seed = f32(i) / 9.;
      let age = fract(u.time * .22 + seed);
      let center = plume(vec2f(0.), age, seed, vec2f(.083, .0), identity);
      let delta = (p * 6.4 - center.xy) / mix(2.1, 15., sqrt(age));
      if (dot(delta, delta) > 1.45) { continue; }
      let puff = soot(delta, age, seed, u.time, .56);
      color = mix(color, puff.rgb * vec3f(1.22, .63, .43), puff.a * u.knobs.z);
    }
    return color;
  }

  fn cinders(p: vec2f) -> vec3f {
    let t = u.time;
    let twist = p.x * 1.7 + .65 * p.y - .6 * t;
    let q = vec2f(p.x * 9. - .78 * sin(p.y * 2.7 + t * 1.8 + twist), p.y * 4. - t * 5.2 + sin(twist));
    let cell = floor(q);
    let seed = hash(cell);
    let center = vec2f(hash(cell + 87.), hash(cell + 37.));
    let distance = length(fract(q) - .17 - center * .66);
    let spark = exp(-distance * 24.) * smoothstep(1. - u.knobs.w, 1., seed);
    let falloff = exp(-abs(p.x) * .84) * smoothstep(-.53, .2, p.y);
    return vec3f(11., 2., .13) * spark * falloff;
  }
`].join('\n')
