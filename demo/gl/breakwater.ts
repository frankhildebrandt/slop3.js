import { turbulence } from '../../examples/webgl-sky-noise.js'
import { clouds } from '../../examples/webgl-cloud-density.js'
import { bows } from '../../examples/webgl-rainbow.js'
import { storm } from '../../examples/webgl-lightning.js'
import { source } from './source.js'
import { shapes } from './shapes.js'

const fragment = source(turbulence, clouds, bows, storm, shapes, /* glsl */ `
  vec3 tempest(vec2 p, float aspect) {
    vec2 uv = p + vec2(.15 * travel, .08);
    float large = billows(uv * vec2(2.1, 3.7), .46 * time, dial.x * .64);
    float small = s3CloudShape(p * vec2(6., 9.) + .04 * time, 1.);
    float cover = cloudBank(large, small, .11 + p.y * 1.16 + .24 * large, dial.y);
    float light = smoothstep(-.45, .8, p.x);
    vec3 sky = mix(vec3(.17, .24, .43), vec3(.26, .58, .72), light);
    sky += vec3(.63, .46, .26) * exp(-abs(p.y + .077) * 5.);
    float depth = smoothstep(.1, .88, .89 * large + .42 * small + .14 * p.y);
    vec3 shadow = mix(vec3(.61, .59, .66), vec3(.048, .066, .16), depth);
    vec3 clouds = shadow + vec3(.42, .32, .24) * light * (1. - cover);
    sky = mix(sky, clouds, .9 * cover);
    float rain = s3Noise(vec2((p.x - .23 * p.y) * 67., p.y - .31 * time));
    sky *= 1. - .28 * rain * cover;
    float bolt = -.27 * aspect + .04 * (travel - .5);
    float power = dial.w * (.86 + .14 * sin(1.54 * time));
    vec3 axis = normalize(vec3(.77 * (p.x - bolt), .98 * (p.y + .126), 1.));
    sky += stormLight(axis, vec2(0., 1.), power, cover) * 1.27;
    sky += vec3(.31, .38, .81) * power * falloff((p - vec2(bolt, .36)) * 5.);
    vec3 ray = normalize(vec3(p.x * 1.36, (p.y + .15) * 1.24, 1.));
    vec3 sun = normalize(vec3(.06, .235, -1.));
    vec3 bow = doubleBow(ray, sun, dial.z);
    sky += bow * (1.35 - .38 * cover);
    return sky;
  }

  vec3 surf(vec2 p, vec3 sky, float lamp) {
    float z = max(.001, -.112 - p.y);
    vec2 point = vec2(p.x, 1.) / (.06 + z);
    float swell = s3Noise(point * vec2(3., 8.) + vec2(.14, .5) * time);
    float chop = s3Noise(point * vec2(6., 13.) - vec2(.36, .64) * time);
    float sparkle = smoothstep(.68, 1., swell * .6 + chop * .53);
    vec3 color = mix(vec3(.025, .085, .165), vec3(.045, .38, .46), swell * .46 + chop * .48);
    color += vec3(.55, .77, .83) * sparkle * .56;
    float beam = exp(-abs(p.x - lamp + (swell - .5) * .14) * 14.);
    color += vec3(1., .54, .21) * sparkle * beam;
    color += vec3(.58, .59, .66) * exp(-z * 34.);
    float cape = .065 * s3Noise(vec2(p.x * 8., 3.)) + .017 * s3Noise(vec2(p.x * 46., 6.));
    float headland = smoothstep(.27, .86, abs(p.x - .08));
    sky = mix(sky, vec3(.23, .29, .42), ink(p.y + .112 - cape * headland) * .71);
    return mix(sky, color, ink(.112 + p.y));
  }

  vec3 basalt(vec3 color, vec2 q, float seed) {
    float pillar = s3Noise(vec2(q.x * 32., seed));
    float cliff = .013 - pow(abs(q.x) * 2.78, 1.6) * .17 + .03 * pillar;
    float bottom = -.185 + .09 * abs(q.x) + .012 * sin(q.x * 73. + time);
    float rock = max(bottom - q.y, q.y - cliff);
    float columns = s3Noise(vec2((q.x - q.y * .27) * 114., q.y * 13. + seed));
    float strata = s3CloudShape(q * vec2(29., 61.) + seed, 0.);
    float cracks = mix(columns, strata, .63);
    vec3 stone = vec3(.027, .047, .094) + vec3(.152, .112, .116) * pillar * cracks;
    stone += vec3(.2, .175, .095) * exp(-abs(q.y - cliff) * 54.) * cracks;
    vec3 result = mix(color, stone, ink(rock));
    float wash = s3CloudShape(q * vec2(26., 132.) + vec2(.55, 2.3) * time, 0.);
    float foam = 1. - smoothstep(.0, .049, abs(q.y - bottom + .035 * (wash - .5)));
    foam *= (1. - smoothstep(.3, .42, abs(q.x))) * smoothstep(.21, .72, wash);
    return mix(result, vec3(.67, .89, .94), foam);
  }

  vec3 tower(vec3 color, vec2 p) {
    vec3 dark = vec3(.023, .038, .087);
    vec3 red = vec3(.95, .114, .063);
    vec3 light = vec3(1., .78, .34);
    vec2 q = p - vec2(0., .356);
    vec2 beam = turn(-.22 * sin(.71 * time)) * q;
    float cone = 1. - smoothstep(.015, .024 + abs(beam.x) * .125, abs(beam.y));
    color += light * cone * .44 * exp(-length(q) * 1.46) * smoothstep(.0, .02, -beam.x);
    float width = .087 - p.y * .128;
    float side = p.x / max(width, .02);
    float curve = sqrt(max(0., 1. - side * side));
    float wall = max(abs(p.x) - width, abs(p.y - .151) - .159);
    vec3 paint = mix(vec3(.88, .88, .93), red, step(.45, fract((p.y - curve * .006) * 6.8)));
    paint *= clamp(.42 + .46 * curve - .31 * side, .21, 1.12);
    paint += vec3(.044, .055, .082);
    float window = box(vec2(p.x - .015, mod(p.y - .017, .087) - .043), vec2(.007, .013));
    paint = mix(paint, dark, ink(window - .003));
    paint = mix(paint, light, ink(window));
    color = mix(color, paint, ink(wall));
    float cap = max(abs(q.x) + q.y * 1.44 - .107, .039 - q.y);
    float rail = min(box(q + vec2(0., .049), vec2(.078, .009)), box(q + vec2(0., .014), vec2(.076, .002)));
    float posts = box(vec2(mod(q.x + .009, .018) - .009, q.y + .032), vec2(.0016, .017));
    rail = min(rail, max(abs(q.x) - .075, posts));
    float rod = line(q, vec2(0., .07), vec2(0., .113)) - .002;
    color = mix(color, dark, ink(min(min(rail, rod), box(q, vec2(.046, .04)))));
    color = mix(color, red * (.71 - q.x * 6.), ink(cap));
    color = mix(color, light, ink(box(q, vec2(.04, .031))));
    color = mix(color, dark, ink(box(vec2(abs(q.x) - .028, q.y), vec2(.003, .036))));
    color += vec3(1., .61, .23) * (.59 * exp(-length(q) * 14.) + (1. + .31 * sin(.71 * time)) * falloff(q * 26.));
    return color;
  }

  void main() {
    float aspect = size.x / size.y;
    vec2 p = (gl_FragCoord.xy - .5 * size) / size.y;
    float scale = min(.98, .98 * aspect);
    vec2 station = vec2(.144 * aspect + .10 * (.5 - travel), -.109 + .037 * (travel - .5)) - look * .034;
    vec3 color = tempest(p + look * .01, aspect);
    color = surf(p, color, station.x);
    vec2 q = (p - station) / scale;
    for (int i = 0; i < 5; ++i) {
      float n = float(i);
      vec2 bird = p - vec2(-.07 + n * .05 + .044 * sin(.35 * time), .03 + .033 * sin(n + time * .43));
      float wing = sin(2.9 * time + n * 3.42) * .005;
      float gull = line(vec2(abs(bird.x), bird.y), vec2(0.), vec2(.014, .004 + wing));
      color = mix(color, vec3(.09, .12, .18), ink(gull - .0015));
    }
    color = tower(color, q);
    color = basalt(color, q, 3.7);
    vec2 edge = (p + vec2(.48 * aspect, .265) + look * .097 + vec2(.15 * travel, 0.)) / .91;
    color = basalt(color, edge, 2.1);
    color *= 1. - .3 * smoothstep(.39, .66, length(p * vec2(1. / aspect, 1.)));
    pixel = vec4(color + (s3Hash(gl_FragCoord.xy) - .5) * .025, 1.);
  }
`)

export default { fragment }
