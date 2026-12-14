import { skyNoiseGlsl } from 'slop3.js/webgl/sky-noise'
import { valleyFog } from '../../examples/webgl-aerial-perspective.js'
import { stems } from '../../examples/webgl-wind-grass.js'
import { occlusion, rays } from '../../examples/webgl-light-shafts.js'
import { mill } from './mill.js'
import { shapes } from './shapes.js'
import { source } from './source.js'
import { tulips } from './tulips.js'

const valley = source(shapes, skyNoiseGlsl, mill, /* glsl */ `
  float wide() {
    return smoothstep(.67, 1.72, size.x / size.y);
  }
  vec2 hub() {
    return mix(vec2(.046, .167), vec2(.145, .124), wide()) + look * .035 + vec2(.044 * (travel - .5), 0.);
  }
  float scale() {
    return mix(.195, .248, wide());
  }
  vec2 sun() {
    return hub() + vec2(-.147 - .07 * wide(), .018 + .168 * (travel - .5));
  }
  vec2 sunUv() {
    return .5 + sun() * vec2(size.y / size.x, 1.);
  }
  float ridge(float x, float layer) {
    float s = x + layer * 3.74 - look.x * layer * .01;
    return .072 - layer * .057 + .082 * cos(s * 4.) - .045 * cos(s * 11.)
      + .056 * s3Noise(vec2(s * 11., layer)) + .014 * s3Noise(vec2(s * 88., layer));
  }
`)

const fragment = source(valley, occlusion, /* glsl */ `
  void main() {
    vec2 uv = gl_FragCoord.xy / size;
    vec2 p = (uv - .5) * vec2(size.x / size.y, 1.);
    float d = millShadow(millParts((p - hub()) / scale()));
    float openSky = (1. - ink(d * scale())) * smoothstep(-.006, .006, p.y - ridge(p.x, 0.));
    vec3 sky = vec3(1., .86, .55) * (.61 + 2.2 * falloff((p - sun()) * 10.));
    pixel = vec4(sunMask(sky, uv, sunUv(), size.x / size.y, openSky), 1.);
  }
`)

const landscape = source(valley, valleyFog, stems, rays, tulips, /* glsl */ `
  vec3 hills(vec3 color, vec2 p, vec3 haze) {
    vec3 eye = vec3(0., 13., 0.);
    for (int i = 0; i < 4; i++) {
      float layer = float(i);
      float h = ridge(p.x, layer);
      float distance = 195. - layer * 45.;
      float crown = s3Noise(vec2(p.x * 142., layer * 7.));
      float tree = layer * (.004 * crown + .0019 * s3Hash(vec2(floor(p.x * 524.), layer)));
      vec3 world = eye + vec3(p.x, p.y + .05, 1.) * distance;
      float fog = valleyMist(eye, world, time, dial.x);
      vec3 rock = mix(vec3(.215, .31, .51), vec3(.019, .152, .16), layer * .33);
      rock += vec3(.132, .094, .093) * exp(-abs(p.y - h) * 15.);
      rock *= .84 + .21 * s3Noise(p * 48.) + .22 * crown * exp(-abs(h - p.y) * 124.);
      color = mix(color, mix(rock, haze, fog), ink(p.y - h - tree));
    }
    return color;
  }

  vec3 garden(vec2 p, float front) {
    float distance = max(.01, front - p.y + .033);
    vec2 q = vec2(p.x + .16, .16) / distance;
    float n = s3Noise(q * vec2(6., 73.)) * .72 + .28 * s3Hash(floor(p * 650.));
    float row = q.x * 1.12 + .19 * n;
    vec3 tone = mix(vec3(.97, .17, .12), vec3(1., .63, .08), s3Hash(vec2(floor(row), .42)));
    vec3 leaf = vec3(.052, .23, .097);
    vec3 field = mix(leaf, tone, smoothstep(.12, .26, fract(row)) * (.21 + n * 1.46));
    return mix(field, leaf * n, smoothstep(.068, .21, distance)) + .038 * n;
  }
`)

const post = source(landscape, /* glsl */ `
  void main() {
    vec2 uv = gl_FragCoord.xy / size;
    vec2 p = (uv - .5) * vec2(size.x / size.y, 1.);
    float r = length(p - sun());
    vec3 haze = mix(vec3(1., .647, .387), vec3(1., .94, .704), exp(-r * 4.));
    vec3 color = mix(haze, vec3(.13, .475, .687), smoothstep(.06, .495, p.y));
    float clouds = s3CloudShape(p * vec2(4.6, 13.) - vec2(time * .041, 0.), 2.);
    color = mix(color, vec3(.97, .73, .58), .82 * smoothstep(.48, .69, clouds));
    color += vec3(.34, .24, .08) * smoothstep(.63, .775, clouds);
    color += vec3(.68, .58, .32) * exp(-r * 10.) + ink(r - .045);
    color = hills(color, p, haze);
    float front = hub().y - scale() * 1.105 - .9 * pow(abs(p.x - hub().x) * .258, 2.);
    vec2 q = (p - hub()) / scale();
    color = timber(color, q, millParts(q), 1. / (size.y * scale()));
    if (p.y < front + .042) {
      float edge = front + .017 + .013 * s3Noise(vec2(p.x * 33., 0.)) + .006 * s3Hash(floor(p * 355.));
      color = mix(color, vec3(.147, .304, .137), ink(p.y - edge));
      color = mix(color, garden(p, front), ink(p.y - front));
    }
    color += vec3(.43, .193, .075) * exp(-r * 5.);
    float gust = dial.y * (.52 + .30 * travel);
    color = flowers(color, p, gust);
    color += beams(source, uv, sunUv(), s3Hash(gl_FragCoord.xy)) * vec3(1., .785, .37) * dial.z * .85;
    color *= 1. - .35 * smoothstep(.31, .74, length(uv - .5));
    pixel = vec4(color + (s3Hash(gl_FragCoord.xy) - .5) * .021, 1.);
  }
`)

export default { fragment, post }
