import { monitor } from '../../examples/webgl-crt-raster.js'
import { shapes } from './shapes.js'
import { source } from './source.js'

const fragment = source(shapes, /* glsl */ `
  const vec3 mint = vec3(.33, 1., .74);
  const vec3 amber = vec3(1., .68, .18);

  float shore(vec2 p) {
    vec2 k = turn(-.42) * p;
    float coast = abs(k.x + .21 * sin(5. * k.y) + .061 * sin(14. * k.y + .6)) - .76;
    float island = .113 - length((p - vec2(.23, .42)) * vec2(.71, 1.21));
    float detail = sin(27. * p.y + 2. * cos(p.x * 36.)) + .65 * sin(61. * p.x + 59. * p.y);
    return max(coast, island) + detail * .018;
  }

  float echo(vec2 p, float spin) {
    float angle = atan(p.y, p.x + .00001);
    float age = fract((spin - angle) / 6.2831853);
    return exp(-age * (4. + 13. * dial.w));
  }

  vec3 chart(vec2 p, float spin) {
    float radius = length(p);
    float scan = echo(p, spin);
    vec2 q = p * (.8 + .67 * dial.z) + look * .13;
    float land = shore(q);
    float ridge = .5 + .5 * cos(land * 145.);
    float contour = (1. - smoothstep(.001, .014, abs(land))) + .37 * smoothstep(.83, 1., ridge);
    vec3 col = vec3(.012, .089, .113) + mint * .065 * falloff(p * 1.6);
    col += mint * (.24 + .38 * scan) * (.36 + contour) * smoothstep(-.043, .016, land);
    float grid = min(abs(fract(4. * radius + .5) - .5), min(abs(p.x), abs(p.y)) * 4.);
    col += mint * .31 * (1. - smoothstep(.005, .029, grid));
    col += mint * scan * (.51 + .49 * radius) * (.42 + .36 * scan);
    col += vec3(.52, 1., .74) * (1. - smoothstep(.002, .008, 1. - scan));
    for (int i = 0; i < 7; i++) {
      float id = float(i);
      vec2 vessel = vec2(.25 * sin(id * 11. + time * .24), -.79 + .233 * id + .03 * cos(time + id));
      vec2 d = q - vessel;
      float hit = echo(vessel - look * .13, spin);
      col += amber * (.42 + hit) * (falloff(d * 24.) + .42 * falloff(d * 13.));
      col += vec3(1., .99, .66) * ink(length(d) - .014);
      if (i == 2) {
        float bracket = abs(max(abs(d.x), abs(d.y)) - .076);
        col += amber * ink(max(bracket - .003, .03 - min(abs(d.x), abs(d.y))));
      }
    }
    return col;
  }

  void main() {
    float scale = min(size.x, size.y) * (.39 + .085 * travel);
    vec2 p = (gl_FragCoord.xy - .5 * size) / scale;
    float radius = length(p);
    float a = atan(p.y, p.x + .00001);
    float phase = time * 1.31 + .12;
    vec3 navy = vec3(.017, .049, .082);
    vec3 col = navy + vec3(.01, .05, .06) * exp(-4. * abs(radius - 1.));
    float tick = abs(fract(a * 22.91831 + .5) - .5);
    float major = abs(fract(a * 3.81972 + .5) - .5);
    float band = abs(radius - 1.017);
    col += mint * .68 * ink(max(tick * .043 - .003, band - .015));
    col += amber * .91 * ink(max(major * .26 - .006, band - .042));
    col += mint * (.55 * ink(abs(radius - .981) - .003) + .25 * exp(-63. * band));
    col = mix(col, chart(p, phase), ink(radius - .961));
    vec2 side = vec2(abs(p.x) - 1.24, abs(p.y));
    float key = floor(side.y * 13.);
    float bars = .08 + .114 * cos(time * 2. + key * 1.78 + sign(p.x));
    float led = box(vec2(side.x - .5 * bars, fract(side.y * 13.) * .077 - .038), vec2(.13 + .5 * bars, .012));
    col += mix(mint, amber, step(6., key)) * ink(led) * .66 * step(side.y, .613);
    pixel = vec4(col, 1.);
  }
`)

const post = source(monitor, /* glsl */ `
  void main() {
    vec2 p = 2. * gl_FragCoord.xy / size - 1.;
    vec2 uv = .5 + .5 * p * (.964 + .051 * dot(p, p));
    float height = .014 + .986 * dial.y;
    float live = smoothstep(.03, .14, height);
    vec4 power = vec4(1., height, live, 1. - live);
    vec3 color = drawMonitor(source, uv, power, 29. + dial.x * 240., time);
    float edge = pow(abs(p.x), 8.) + pow(abs(p.y), 8.);
    float light = .029 * exp(-22. * abs(p.y - .77 + p.x * .21));
    pixel = vec4((color + light) * (1. - smoothstep(.8, 1.36, edge)), 1.);
  }
`)

export default { fragment, post }
