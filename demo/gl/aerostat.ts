import { drops } from '../../examples/webgl-lens-drops.js'
import { frost } from '../../examples/webgl-lens-frost.js'
import { optics } from '../../examples/webgl-radial-lens.js'
import { iceHalo } from '../../examples/webgl-sun-halo.js'
import { source } from './source.js'
import { shapes } from './shapes.js'

const fragment = source(iceHalo, frost, shapes, /* glsl */ `
  vec3 sunrise(vec2 p, vec2 center) {
    vec2 d = p - center;
    float radius = length(d);
    vec3 top = vec3(.112, .273, .52), horizon = vec3(1., .425, .195);
    vec3 color = mix(horizon, top, smoothstep(-.08, .5, p.y));
    float streak = s3LensNoise(p * vec2(4., 57.) + time * .027);
    float wisp = s3LensNoise(p * vec2(7., 172.) - time * .054);
    color += vec3(.61, .3, .25) * smoothstep(.62, .95, .74 * streak + .26 * wisp);
    color += vec3(1., .615, .24) * (.72 * exp(-radius * 5.1) + .87 * exp(-radius * 18.));
    color += vec3(.65, .96, 1.) * ink(radius - .049);
    vec3 sun = normalize(vec3(0., .144, 1.));
    vec3 ray = normalize(sun + 1.41 * vec3(d.x, d.y * sun.z, -d.y * sun.y));
    return color + iceCrystals(ray, sun, dial.w) * 1.7;
  }

  vec3 valley(vec3 color, vec2 p, float layer) {
    vec2 q = vec2(3.4 * p.x, layer * 5.36);
    float cliff = smoothstep(.31, .39, s3LensNoise(q + 3.2));
    float face = s3LensNoise(q * vec2(19., 7.2)) * .66 + .33 * s3LensNoise(q * 68.);
    float top = -.062 * layer - .055 + .131 * cliff + .082 * s3LensNoise(q * 2.) + .021 * face;
    float under = top - p.y;
    float ledges = s3LensNoise(p * vec2(34., 120.) + layer);
    face = mix(face, ledges, .29);
    float snow = 1. - smoothstep(.0, .02 + .031 * face, under);
    float sunlit = smoothstep(.18, .73, s3LensNoise(q * 2.3 + 8.) + .29 * face);
    vec3 rock = mix(vec3(.119, .103, .218), vec3(.534, .183, .135), face) * (.65 + .39 * sunlit);
    rock = mix(rock, mix(vec3(.53, .64, .87), vec3(1., .739, .49), sunlit), snow);
    float fog = .59 - .14 * layer + .38 * smoothstep(.02, .214, under);
    float mist = exp(-abs(p.y + .085 + layer * .069) * 15.);
    rock = mix(rock, vec3(.96, .565, .424), clamp(fog + mist * .18, 0., .82));
    return mix(color, rock, ink(-under));
  }

  vec3 balloon(vec3 color, vec2 p, float scale, vec3 tint, float offset) {
    vec2 q = p / scale;
    if (abs(q.x) > 1.1 || abs(q.y) > 2.09) return color;
    float u = max(.0, -q.y);
    float y = q.y / (q.y > 0. ? 1. : 1.62);
    float radius = sqrt(max(0., 1. - y * y)) * (1. - .18 * u) + .023 * u;
    float theta = asin(clamp(q.x / max(.001, radius), -1., 1.));
    float seam = fract(theta * 3.82 + offset);
    float fold = sin(seam * 3.141592);
    float d = length(vec2(q.x / max(.2, 1. - .16 * u), y)) - (1. + .023 * fold);
    d = max(d, -q.y - 1.55);
    float stripe = step(.5, fract(theta * 1.91 + offset * .5));
    float band = abs(abs(q.y + .14) - .67);
    vec3 cloth = mix(tint, vec3(1., .852, .55), stripe);
    cloth = mix(cloth, vec3(.071, .174, .273), 1. - smoothstep(.057, .074, band));
    cloth += .16 * smoothstep(.018, .061, fold);
    vec3 normal = normalize(vec3(sin(theta), y * 1.34, cos(theta)));
    float sun = dot(normal, normalize(vec3(-.86, .32, .33)));
    cloth *= (.57 + .47 * sun) * (.84 + .21 * fold);
    cloth += vec3(.6, .24, .066) * pow(max(0., -sin(theta)), 6.);
    cloth += vec3(.94, .37, .083) * falloff((q + vec2(0., 1.43)) * 3.27) * (.86 + .14 * sin(time * 4.4));
    vec3 dark = vec3(.114, .059, .095);
    float rope = line(vec2(abs(q.x), q.y), vec2(.38, -1.31), vec2(.087, -1.83));
    color = mix(color, dark, ink((rope - .008) * scale));
    color = mix(color, dark, ink(box(q + vec2(0., 1.904), vec2(.145, .108)) * scale));
    color = mix(color, vec3(.97, .531, .175), ink(box(q + vec2(.05, 1.908), vec2(.066, .073)) * scale));
    return mix(color, cloth, ink(d * scale));
  }

  void main() {
    float aspect = size.x / size.y;
    vec2 p = (gl_FragCoord.xy - .5 * size) / size.y;
    float lift = travel - .5;
    vec2 sun = vec2(-.173 * aspect, .172 - .074 * lift) - look * .012;
    vec3 color = sunrise(p, sun);
    for (int i = 0; i < 5; ++i) {
      float layer = float(i);
      vec2 shift = vec2(.076 * lift, lift * .043) + look * .014;
      color = valley(color, p + shift * (.4 + layer), layer);
    }
    float scale = min(1., aspect * 1.04);
    vec2 center = vec2(aspect * .164, .207 + .13 * lift) - look * .048;
    center += vec2(.025 * sin(time * .32), .022 * sin(time * .46));
    vec2 far = p + vec2(.37 * aspect, -.103 - .026 * sin(.4 * time)) + look * .02;
    color = balloon(color, far, .071 * scale, vec3(.16, .8, .8), .88);
    vec2 mid = p + vec2(.008 * aspect, -.067 - .12 * lift - .01 * cos(time * .47)) + look * .03;
    color = balloon(color, mid, .046 * scale, vec3(.95, .46, .08), .4);
    color = balloon(color, turn(.054 * sin(.66 * time)) * (p - center), .157 * scale,
                    vec3(.96, .083, .05), .61 + .37 * sin(time * .3));
    pixel = vec4(color, 1.);
  }
`)

const post = source(drops, frost, optics, /* glsl */ `
  void main() {
    vec2 uv = gl_FragCoord.xy / size;
    float aspect = size.x / size.y;
    vec3 water = windowDrops(uv, aspect, time, dial.x);
    vec3 ice = windowIce(uv, max(1., aspect), dial.y);
    vec2 point = uv + water.xy * .116 + ice.xy * 2.;
    vec3 color = windowEdges(source, point, aspect, dial.z);
    color += water.z * (.068 + .52 * water.y);
    color = mix(color, vec3(.77, .88, 1.), ice.z * .72);
    pixel = vec4(color, 1.);
  }
`)

export default { fragment, post }
