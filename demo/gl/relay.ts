import { newsprint } from '../../examples/webgl-ink-print.js'
import { interference } from '../../examples/webgl-signal-tear.js'
import { shapes } from './shapes.js'
import { source } from './source.js'

const fragment = source(shapes, /* glsl */ `
  const vec3 night = vec3(.042, .114, .183);
  const vec3 paper = vec3(.995, .89, .678);
  const vec3 vermilion = vec3(.975, .243, .135);

  float ridge(float x, float seed) {
    float a = abs(fract(.87 * x + seed) - .5);
    float b = abs(fract(3.2 * x - seed * 1.7) - .5);
    float c = abs(fract(12. * x + seed) - .5);
    return .29 * a + .082 * b + .022 * c;
  }

  vec3 horizon(vec2 p) {
    vec3 sky = mix(paper, vec3(.22, .641, .704), smoothstep(.02, .54, p.y));
    vec2 s = p - vec2(.147, -.04 + .31 * dial.w);
    float r = length(s);
    sky = mix(sky, paper, ink(abs(r - .251) - .002));
    sky = mix(sky, paper, ink(abs(r - .272) - .0009));
    vec3 sun = mix(vec3(1., .589, .184), vermilion, smoothstep(-.19, .04, s.y));
    float stripe = ink(abs(fract(44. * s.y) - .5) * .023 - max(0., -.036 * s.y));
    sun = mix(sun, paper, stripe * (1. - smoothstep(-.12, 0., s.y)));
    sky = mix(sky, sun, ink(r - .24));
    for (int i = 0; i < 13; i++) {
      float id = float(i);
      vec2 star = p - vec2(.69 * sin(id * 12.59 + id * id), .29 + .14 * sin(id * 6.99));
      vec2 d = abs(star);
      float crosshair = min(d.x, d.y) * 2.4 + max(d.x, d.y);
      sky = mix(sky, paper, ink(crosshair - .006 - .005 * sin(id + time)));
    }
    for (int i = 0; i < 4; i++) {
      float k = float(i);
      float x = p.x + (travel - .5) * .031 * k;
      float height = ridge(x, .18 + .19 * k);
      float y = p.y + .127 + .064 * k - .125 * abs(x);
      float side = step(height, ridge(x + .002, .18 + .19 * k));
      vec3 rock = mix(vec3(.15, .494, .552), night, k * .281);
      rock += side * vec3(.06, .089, .058) * (1. - smoothstep(.0, .13, height - y));
      sky = mix(sky, rock, ink(y - height));
    }
    return sky;
  }

  vec3 station(vec3 rgb, vec2 p) {
    vec2 foot = vec2(-.115, -.091);
    vec2 q = p - foot;
    vec2 leg = vec2(abs(q.x), q.y);
    float strut = line(leg, vec2(.025, 0.), vec2(.122, -.216)) - .014;
    strut = min(strut, line(leg, vec2(.061, -.084), vec2(-.1, -.187)) - .006);
    strut = min(strut, box(q + vec2(0., .203), vec2(.142, .026)));
    strut = min(strut, box(q + vec2(0., .11), vec2(.1, .007)));
    rgb = mix(rgb, night, ink(strut));
    rgb = mix(rgb, night, ink(length(q) - .057));
    rgb = mix(rgb, vermilion, ink(length(q) - .029));
    rgb = mix(rgb, paper, ink(length(q) - .013));
    q = turn(.19 + .81 * dial.z + .083 * sin(time * .62)) * q;
    float x = abs(q.x);
    float hull = max(.037 + 1.92 * x * x - q.y, q.y - .157);
    rgb = mix(rgb, night, ink(hull));
    for (int i = 1; i < 5; i++) {
      float rib = abs(q.y - .043 - (1.8 + float(i * i)) * x * x) - .0025;
      rgb = mix(rgb, vec3(.11, .33, .408), ink(max(rib, hull)));
    }
    vec2 lip = (q - vec2(0., .157)) * vec2(1., 5.);
    rgb = mix(rgb, night, ink(length(lip) - .26));
    rgb = mix(rgb, paper, ink(length(lip) - .248));
    rgb = mix(rgb, vermilion, ink(length(lip) - .228));
    rgb = mix(rgb, night, ink(length(lip) - .189));
    float wire = line(vec2(x, q.y), vec2(.225, .16), vec2(.013, .295));
    rgb = mix(rgb, night, ink(min(wire - .005, box(q - vec2(0., .222), vec2(.006, .087)))));
    vec2 feed = q - vec2(0., .303);
    rgb = mix(rgb, night, ink(box(feed, vec2(.031, .019))));
    rgb = mix(rgb, paper, ink(box(feed, vec2(.019, .008))));
    float signal = fract(time * .68 - length(feed) * 19.);
    float beam = max(abs(signal - .5) * .053 - .002, abs(feed.x) - .72 * feed.y);
    float fade = smoothstep(.025, .06, length(feed)) * (1. - smoothstep(.14, .24, length(feed)));
    return mix(rgb, night, fade * ink(beam));
  }

  void main() {
    vec2 p = (gl_FragCoord.xy - .5 * size) / size.y;
    float zoom = min(1., 1.26 * size.x / size.y) * (.93 + .14 * travel);
    p = (p + look * .038 + (travel - .5) * vec2(.119, .034)) / zoom;
    vec3 rgb = station(horizon(p), p);
    float hill = p.y + .308 - ridge(.48 * p.x, .08) * .43;
    rgb = mix(rgb, night, ink(hill));
    float edge = min(gl_FragCoord.y, size.y - gl_FragCoord.y) / size.y;
    rgb = mix(rgb, paper, ink(edge - .025));
    pixel = vec4(rgb, 1.);
  }
`)

const post = source(newsprint, interference, /* glsl */ `
  void main() {
    vec2 uv = gl_FragCoord.xy / size;
    float fault = dial.y * (.7 + .3 * sin(time * 5.));
    float offset = s3SignalOffset(uv.y, time * 24., 63., fault);
    vec2 shifted = uv + vec2(offset, 0.);
    vec3 rgb = printSheet(source, shifted, dial.x, .5 + .5 * sin(time * 3.));
    vec3 split = detune(source, uv, time, fault) - texture(source, shifted).rgb;
    pixel = vec4(clamp(rgb + split, 0., 1.), 1.);
  }
`)

export default { fragment, post }
