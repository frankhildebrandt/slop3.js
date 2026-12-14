import { stock } from '../../examples/webgl-film-stock.js'
import { balance } from '../../examples/webgl-color-balance.js'
import { sharpness } from '../../examples/webgl-sharpen.js'
import { grain } from '../../examples/webgl-film-grain.js'
import { source } from './source.js'
import { shapes } from './shapes.js'

const fragment = source(balance, shapes, /* glsl */ `
  vec3 candy(float id) {
    float n = fract(sin(id * 3.24) * 232.54);
    if (n < .19) return vec3(.99, .081, .127);
    if (n < .37) return vec3(1., .62, .029);
    if (n < .53) return vec3(.031, .77, .84);
    if (n < .69) return vec3(.41, .12, .84);
    if (n < .84) return vec3(1., .18, .52);
    return vec3(.37, .88, .39);
  }

  vec3 sugar(vec2 q, vec3 tint) {
    vec3 n = vec3(q, sqrt(max(0., 1. - dot(q, q))));
    float key = max(0., dot(n, normalize(vec3(-.58, .72, .53))));
    float rim = pow(1. - n.z, 2.);
    vec3 base = tint * (.42 + .62 * key + .19 * n.z);
    base += .24 * rim * vec3(.61, .74, .95);
    base += vec3(1., 1., .94) * falloff((q - vec2(-.33, .51)) * vec2(5.6, 6.8));
    return base + vec3(.45, .56, .66) * falloff((q - vec2(.7, .24)) * vec2(16., 4.));
  }

  vec3 sweets(vec2 q, float layer, vec3 color) {
    vec2 uv = q * 3.87 + layer * vec2(.46, .53);
    uv = turn((layer - .5) * .3) * uv;
    uv.y += .071 * sin(uv.x * 2.14);
    float row = floor(uv.y * 1.14 + .5);
    uv.x += mod(row, 2.) * .5;
    vec2 id = vec2(floor(uv.x + .5), row);
    if (row > 2. + layer || (row == 2. + layer && mod(id.x, 5.) == 1.)) return color;
    vec2 d = uv - vec2(id.x, id.y / 1.14);
    float key = dot(id, vec2(16.31, 2.8)) + layer + .21;
    d += .029 * sin(vec2(key, key * 28.));
    float r = length(d) - .49;
    float depth = .84 + .14 * (1. - length(q)) - .25 * layer;
    return mix(color, sugar(d / .49, candy(key)) * depth, ink(r * .054));
  }

  vec3 globe(vec2 p, vec3 backdrop) {
    vec2 q = (p - vec2(0., .16)) / .222;
    float radius = length(q);
    if (radius > 1.04) return backdrop;
    float z = sqrt(max(0., 1. - dot(q, q)));
    vec2 inside = q * (1.2 - .26 * z) + vec2(travel - .5, .0) * .25 + look * .024;
    vec3 glass = mix(backdrop, vec3(.66, .89, .96), .37);
    vec3 shade = mix(vec3(.14, .057, .16), glass, smoothstep(.21, .41, inside.y));
    glass = sweets(inside, 0., sweets(inside, 1., shade));
    glass *= .82 + .18 * smoothstep(-.76, -.48, q.y);
    float fresnel = pow(1. - z, 2.);
    glass = mix(glass, vec3(.95, .98, 1.), fresnel * .93);
    vec2 shine = q + .06 * look;
    vec2 reflection = turn(-.44) * (shine - vec2(-.61, .4));
    reflection.x += reflection.y * reflection.y * .52;
    float panel = box(reflection, vec2(.092, .29));
    float split = smoothstep(.003, .015, abs(reflection.y - .08));
    glass += vec3(.8, .96, 1.) * (1. - smoothstep(-.01, .027, panel)) * split * .64;
    glass += vec3(1., .94, .87) * falloff((shine - vec2(.72, .39)) * vec2(14., 3.));
    glass += .35 * exp(-abs(radius - .964) * 76.);
    return mix(backdrop, glass, ink((radius - 1.) * .222));
  }

  vec3 chrome(float v) {
    vec3 steel = mix(vec3(.19, .25, .33), vec3(.98, .96, .91), smoothstep(-.88, .72, v));
    steel *= .36 + .64 * smoothstep(-.03, .12, abs(v + .12));
    steel += .48 * exp(-abs(v - .61) * 12.);
    return steel + vec3(.5, .31, .34) * exp(-abs(v + .74) * 9.);
  }

  vec3 enamel(vec2 p, float width) {
    float side = p.x / width;
    float curve = sqrt(max(0., 1. - side * side));
    vec3 paint = vec3(.96, .055, .091) * (.35 + .59 * curve - .26 * side);
    paint += vec3(.54, .54, .51) * exp(-abs(side + .64) * 16.);
    return paint + vec3(.28, .19, .19) * exp(-abs(side - .84) * 24.);
  }

  vec3 hardware(vec3 color, vec2 p) {
    vec3 dark = vec3(.06, .048, .085);
    float width = .124 - p.y * .15;
    float body = max(abs(p.x) - width, abs(p.y + .157) - .145);
    color = mix(color, enamel(p, max(width, .05)), ink(body));
    float base = box(p + vec2(0., .302), vec2(.172, .019)) - .01;
    float collar = box(p + vec2(0., .019), vec2(.151, .021)) - .007;
    float lid = box(p - vec2(0., .354), vec2(.118, .014)) - .01;
    float band = min(lid, min(collar, base));
    color = mix(color, enamel(p, .162) + .16 * exp(-abs(band + .004) * 186.), ink(band));
    float trim = min(abs(band + .002), abs(band + .021));
    color = mix(color, chrome(p.y * 5. + p.x), ink(max(band, trim - .0028)));
    color = mix(color, chrome((p.y - .393) * 56.), ink(length(p - vec2(0., .393)) - .018));
    vec2 coin = p + vec2(0., .139);
    float r = length(coin);
    color *= 1. - .46 * falloff((coin + vec2(0., .014)) * 10.4);
    color = mix(color, chrome(coin.y * 12.), ink(r - .081));
    color = mix(color, dark, ink(abs(r - .07) - .0021));
    color = mix(color, dark, ink(box(coin - vec2(0., .047), vec2(.024, .004)) - .001));
    vec2 lever = turn(time * -.37 - travel * 3.14) * coin;
    color = mix(color, dark, ink(box(lever, vec2(.051, .011)) - .006));
    color = mix(color, chrome(lever.y * 67.), ink(box(lever, vec2(.05, .010)) - .004));
    color = mix(color, chrome(coin.y * 49.), ink(r - .021));
    color = mix(color, dark, ink(r - .006));
    float opening = box(p + vec2(0., .248), vec2(.044, .018)) - .009;
    color = mix(color, chrome((p.y + .248) * 32.), ink(opening - .005));
    color = mix(color, dark, ink(opening));
    vec2 prize = (p + vec2(.004, .26)) / .019;
    color = mix(color, sugar(prize, vec3(.039, .77, .83)) * .87, ink(max(opening, (length(prize) - 1.) * .019)));
    return color;
  }

  void main() {
    float aspect = size.x / size.y;
    vec2 uv = (gl_FragCoord.xy - .5 * size) / size.y;
    float scale = min(1., aspect * 1.43) * (.93 + .12 * travel);
    vec2 p = (uv + (travel - .5) * vec2(.093, .04) + .023 * look) / scale;
    vec3 color = mix(vec3(.17, .67, .77), vec3(.95, .72, .71), smoothstep(-.6, .57, p.x + p.y * .35));
    color += .23 * falloff((p + vec2(.18, -.04)) * 2.6);
    color = mix(color, vec3(.98, .76, .61) - .14 * p.x, 1. - smoothstep(-.29, -.097, p.y));
    color *= 1. - .53 * falloff((p + vec2(-.13, .32)) * vec2(3.8, 17.));
    color *= 1. - .6 * falloff((p + vec2(0., .328)) * vec2(6., 75.));
    color = hardware(globe(p, color), p);
    for (int i = 0; i < 6; ++i) {
      float k = float(i);
      float side = mod(k, 2.) * 2. - 1.;
      float depth = sin(k * 4.5);
      vec2 ball = vec2(side * (.21 + .054 * k) + .042 * sin(k + .4 * time), -.33 + depth * .049);
      vec2 q = (p - ball) / .036;
      color *= 1. - .58 * falloff((q - vec2(.5, -.93)) * vec2(.73, 2.6));
      color *= 1. - .55 * falloff((q - vec2(.04, -.96)) * vec2(1.64, 6.));
      color = mix(color, sugar(q, candy(k + 1.45)), ink((length(q) - 1.) * .036));
    }
    vec3 linear = pow(clamp(color, 0., 1.), vec3(2.2));
    pixel = vec4(printColor(linear, dial.y * 2. - 1.), 1.);
  }
`)

const post = source(stock, sharpness, grain, /* glsl */ `
  void main() {
    vec2 uv = gl_FragCoord.xy / size;
    vec3 detail = crisp(source, uv, dial.z);
    vec3 graded = filmLook(detail, dial.x);
    pixel = vec4(grainPrint(graded, time, dial.w), 1.);
  }
`)

export default { fragment, post }
