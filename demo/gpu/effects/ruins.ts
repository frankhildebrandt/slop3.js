import { caustics } from '../../../examples/webgpu-caustics.js'
import { architecture } from './architecture.js'

const fragment = [architecture, ...caustics, /* wgsl */ `
  fn map(p: vec3f) -> vec2f {
    let bay = vec2f(5.6, 4.6);
    let q = p.xz - round(p.xz / bay) * bay;
    let x = 2.8 - abs(q.x);
    let foot = vec3f(x, p.y - .23, q.y);
    let column = length(foot.xz) - .34;
    let cap = min(p.y, 3.6 - p.y);
    let ring = mix(.09, .006, smoothstep(.0, .18, abs(cap - .61)));
    let pillar = max(column - ring, -cap);
    let base = box(vec3f(x, cap - .235, q.y), vec3f(.54, .235, .54)) - .026;
    let vault = abs(length(vec2f(q.x, p.y - 3.57)) - 2.78) - .32;
    let arch = max(max(vault, abs(q.y) - .37), 3.56 - p.y);
    var stone = nearest(vec2f(pillar, 1.), vec2f(base, 2.));
    stone = nearest(stone, vec2f(arch, 3.));
    stone.x = max(stone.x, -.65 - p.z);
    return nearest(stone, vec2f(p.y, 0.));
  }

  fn masonry(p: vec3f, n: vec3f, id: f32) -> vec3f {
    var uv = vec2f(p.x + p.z, p.y);
    if (id == 0.) { uv = p.xz * vec2f(.94, .68); }
    if (id == 1.) { uv.x = atan2(n.z, n.x) * 2.23; uv.y *= 1.59; }
    if (id == 3.) { uv.x = atan2(p.y - 3.57, p.x - 5.6 * round(p.x / 5.6)) * 6.; uv.y = p.z + .5; }
    let gap = abs(fract(uv) - .5);
    let joints = 1. - smoothstep(.443, .501, max(gap.x, gap.y));
    let patina = grit((p.xz + p.y * .83) * 3.37);
    let algae = mix(vec3f(.051, .14, .16), vec3f(.31, .54, .44), smoothstep(.29, .9, patina));
    let rock = mix(algae, vec3f(.39, .44, .36), hash(floor(uv)) * .5);
    return rock * (.43 + .57 * joints) * (.53 + .68 * patina);
  }

  fn shoal(st: vec2f, time: f32) -> f32 {
    let pos = vec2f(st.x * 5.1 - time * .32, st.y * 11. + .16 * sin(st.x * 5.4 + time));
    let k = floor(pos);
    let scale = .73 + .69 * hash(k + 91.);
    let q = (fract(pos) - .5 + (vec2f(hash(k), hash(k + 39.)) - .5) * .53) / scale;
    let body = length(q * vec2f(1., 1.54)) - .083;
    let tail = max(abs(q.x + .103) - .045, abs(q.y + .025 * sin(time * 12. + scale * 31.)) + (q.x + .049) * .83);
    let swim = smoothstep(-.04, .1, st.y) * (1. - smoothstep(.15, .38, st.y));
    return (1. - smoothstep(-.003, .009, min(body, tail))) * swim * smoothstep(.28, .68, hash(k + 3.));
  }

  @fragment fn fragment(@builtin(position) frag: vec4f) -> @location(0) vec4f {
    let st = screen(frag.xy);
    let position = u.travel - .5;
    let eye = vec3f(-.69 + u.look.x * .89 + position * 1.44, 3.32 - 2.5 * u.knobs.y - position * .46, -2.77 + position * 8.4);
    let ray = normalize(vec3f(st * 1.48 + vec2f(.14 - .08 * u.look.x, .026 + .08 * u.look.y), 1.));
    let hit = trace(eye, ray);
    let p = eye + ray * hit.x;
    let sun = normalize(vec3f(.45, 1., .18));
    let shallow = smoothstep(-.37, .62, ray.y);
    let air = mix(vec3f(.002, .024, .074), vec3f(.003, .45, .46), shallow);
    let shaft = (st.x - .38) / max(.24, .91 - st.y);
    let spokes = noise(vec2f(shaft * 13., u.time * .23)) * .68 + noise(vec2f(shaft * 64., u.time * .26)) * .32;
    let beams = vec3f(.26, .91, .74) * pow(spokes, 2.) * exp(-abs(shaft + .13) * 1.75) * (shallow + .23);
    var color = air;
    if (hit.y >= 0.) {
      let n = face(p, hit.x);
      let stone = masonry(p, n, hit.y);
      let a = saturate(map(p + .48 * n).x * 2.04);
      let b = saturate(map(p + 1.14 * n).x * .88);
      let light = (.12 + .88 * max(0., dot(n, sun))) * (.12 + .88 * a * b);
      let focus = poolLight(stone, p, n, 4.6 * u.knobs.x, u.time);
      let fade = exp(-hit.x * (.05 + .15 * u.knobs.z));
      color = mix(air, focus * light * vec3f(.36, 1.28, 1.2), fade);
    } else if (ray.y > .06) {
      let surface = ray.xz * (8. - eye.y) / ray.y;
      let foam = grit(surface * .61 + u.time * .23);
      color += vec3f(.23, .57, .61) * pow(foam, 3.) * shallow;
    }
    color += beams * (1. - exp(-hit.x * .15));
    color *= 1. - shoal(st, u.time) * .76;
    let dust = motes(st * 19. + vec2f(sin(u.time * .24), u.time * .24), u.time)
      + .58 * motes(st * 32. - vec2f(u.time * .31), u.time);
    color += vec3f(.43, .86, 1.) * dust;
    return finish(film(color * .98), frag.xy);
  }
`].join('\n')

export default { fragment }
