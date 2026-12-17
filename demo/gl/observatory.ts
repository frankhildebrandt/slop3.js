import { starlight } from '../../examples/webgl-starfield.js'
import { curtains } from '../../examples/webgl-aurora.js'
import { shower } from '../../examples/webgl-meteors.js'
import { moonlight } from '../../examples/webgl-moon.js'
import { source } from './source.js'
import { shapes } from './shapes.js'

const fragment = source(starlight, curtains, shower, moonlight, shapes, /* glsl */ `
  vec3 sky(vec2 p, vec2 moon) {
    vec2 uv = p + vec2(.007 * time, .2);
    vec3 night = mix(vec3(.225, .21, .52), vec3(.009, .022, .104), smoothstep(-.16, .38, p.y));
    float galaxy = s3CloudShape(uv * vec2(3., 6.), 1.);
    float band = abs(p.y + p.x * .43 - .3);
    night += vec3(.19, .105, .38) * exp(-band * 6.) * galaxy;
    night += nightStars(uv * .81, p.y + .26, dial.x * (2.3 + galaxy));
    night += shootingStars(p - vec2(.08, .27), time, dial.z * 2.);
    float age = fract(time * .25 + .05);
    vec2 head = vec2(.27 * min(size.x / size.y, 1.85), .343) + (.1 - age) * vec2(.78, .406);
    vec2 streak = turn(-.48) * (p - head);
    float trail = s3MeteorTrail(-streak.x * .72, abs(streak.y) * .63, age);
    float flare = s3MeteorTrail(0., 0., age) * exp(-length(streak) * 112.);
    night += dial.z * (vec3(.82, 1.1, 1.35) * trail + vec3(1.4, .94, .42) * flare);
    vec3 ray = normalize(vec3(p.x * 1.4, .104 + .6 * p.y + .051 * sin(p.x * 4.), 1.));
    vec3 lights = polarLights(ray, time, .09 + .75 * smoothstep(-.4, .9, p.x));
    night += lights * (dial.y * 3.1) + vec3(.01, .25, .23) * dial.y * exp(-abs(p.y) * 5.);
    vec2 q = p - moon;
    float r = length(q);
    vec3 axis = normalize(vec3(.0, .48, 1.));
    vec3 eye = normalize(axis + .285 * vec3(q.x, q.y * axis.z, -q.y * axis.y));
    vec3 rock = lunarDisc(eye, axis, dial.w);
    night += vec3(.36, .57, .82) * exp(-r * 8.);
    night = mix(night, vec3(.08, .12, .24) + rock * 1.38, ink(r - .094));
    night += vec3(.4, .66, .9) * exp(-abs(r - .094) * 180.) * .29;
    return night;
  }

  float ridge(float x, float lane) {
    vec2 p = vec2(x * 4., lane * 9.);
    return .15 - .108 * lane - abs(s3Noise(p) - .5) * .41
      - .19 * s3Noise(p * 2.1) + .068 * s3Noise(p * 5.9)
      + .024 * s3Noise(p * 18.7) + .009 * s3Noise(p * 53.);
  }

  vec3 peaks(vec3 color, vec2 p, float lane) {
    float top = ridge(p.x, lane);
    if (p.y > top + .003) return color;
    float below = top - p.y;
    float slope = ridge(p.x + .014, lane) - top;
    vec2 stone = vec2(p.x + below * .27, p.y) * vec2(73., 24.);
    float texture = s3CloudShape(stone, 0.);
    float snow = smoothstep(.36, .54, texture - below * 3. + slope * 5.);
    vec3 rock = mix(vec3(.085, .083, .22), vec3(.23, .28, .48), texture + slope * 6.);
    rock += snow * vec3(.4, .54, .65) * (.68 + slope * 5.);
    rock = mix(rock, vec3(.27, .39, .68), .29 + below * 1.3);
    return mix(color, rock * (1. - lane * .3), ink(-below));
  }

  float forest(vec2 p, float scale) {
    float x = p.x * scale, cell = floor(x);
    float h = .36 + .83 * s3Hash(vec2(cell, scale));
    float y = p.y * scale / h;
    float level = y * 3.7;
    float tier = fract(level + .6 * s3Hash(vec2(7., cell)));
    float width = (.048 + .36 * (1. - y / 1.84)) * (1. - tier * .5);
    float branch = .026 * sin(y * 81. + cell) + .018 * sin(y * 130.);
    float edge = max(abs(fract(x) - .5) - width - branch, y - 1.8);
    return min(edge, y - .14) / scale;
  }

  vec3 station(vec3 color, vec2 p) {
    vec3 brass = vec3(.93, .48, .18);
    vec3 dark = vec3(.035, .048, .092);
    vec2 d = p - vec2(.036, -.22);
    float dome = length(d * vec2(1., 1.24));
    float arch = min(max(dome - .205, -d.y), box(d + vec2(0., .58), vec2(.206, .58)));
    float normal = sqrt(max(0., 1. - pow(min(1., dome / .206), 2.)));
    float light = clamp(.32 - d.x * 2.7 + d.y * 1.7, 0., 1.);
    float seam = abs(fract(atan(d.x, max(.001, normal) * .2) * 4.) - .5);
    vec3 wall = dark + brass * (.12 + .8 * light * light) * (.52 + normal * .45);
    wall += vec3(.4, .72, .98) * light * (1. - smoothstep(.0, .48, normal));
    wall *= .58 + .42 * smoothstep(.012, .05, seam);
    if (d.y < .0) {
      float shade = smoothstep(-.2, .12, -d.x);
      float seams = step(.968, fract(d.x * 32.));
      wall = dark + vec3(.11, .15, .21) * shade * (1. - .5 * seams);
    }
    wall = mix(wall, dark, ink(abs(d.x + .034) - .045) * step(0., d.y));
    color = mix(color, wall, ink(arch));
    color = mix(color, dark, ink(box(d, vec2(.22, .009))));
    color += vec3(.26, .47, .81) * ink(box(d - vec2(0., .009), vec2(.22, .002)));
    color = mix(color, dark, ink(box(d + vec2(.036, -.045), vec2(.145, .009))));
    color = mix(color, brass * .59, ink(box(d + vec2(.036, -.052), vec2(.14, .003))));
    float lamp = box(vec2(mod(d.x, .041) - .0205, d.y + .048), vec2(.009, .026));
    color += vec3(1., .48, .135) * (ink(lamp) + .5 * exp(-max(.0, lamp) * 102.)) * step(abs(d.x), .19);
    return color;
  }

  vec3 scope(vec3 color, vec2 p, float elevation) {
    vec3 black = vec3(.014, .022, .055);
    vec3 gold = vec3(.96, .53, .16);
    float support = min(line(p, vec2(0.), vec2(-.102, -.178)), line(p, vec2(0.), vec2(.096, -.18)));
    color = mix(color, black, ink(support - .021));
    color = mix(color, gold * .6, ink(support - .011));
    vec2 q = turn(elevation) * p;
    float tube = min(box(q + vec2(.05, 0.), vec2(.198, .053)), box(q - vec2(.18, 0.), vec2(.08, .021)));
    float hood = box(q + vec2(.238, 0.), vec2(.044, .071));
    float bands = min(min(abs(q.x + .155), abs(q.x + .08)), abs(q.x - .121));
    float rings = min(box(vec2(bands, q.y), vec2(.01, .059)), box(q - vec2(.236, 0.), vec2(.01, .032)));
    vec3 metal = mix(vec3(.12, .19, .32), vec3(.74, .88, 1.), smoothstep(-.02, .05, q.y));
    float trim = ink(min(min(rings, hood), box(q - vec2(.173, 0.), vec2(.018, .028))));
    vec3 base = mix(metal, gold, trim);
    base *= .29 + .8 * smoothstep(-.03, .043, q.y);
    base += vec3(.53, .75, 1.) * exp(-abs(q.y - .032) * 96.);
    base *= 1. - .74 * ink(min(abs(q.x + .26), abs(q.x + .202)) - .0022);
    float body = min(tube, min(rings, hood));
    color = mix(color, black, ink(body - .006));
    color = mix(color, base, ink(body));
    float ridge = box(q + vec2(.012, -.072), vec2(.093, .006));
    color = mix(color, black, ink(ridge - .003));
    color = mix(color, gold, ink(ridge));
    color += vec3(.44, .78, .9) * ink(box(q - vec2(.04, -.037), vec2(.07, .001)));
    color = mix(color, gold * .81, ink(box(vec2(abs(q.x + .012) - .062, q.y - .061), vec2(.005, .013))));
    float joint = length(p + vec2(0., .035));
    color = mix(color, black, ink(joint - .049));
    color = mix(color, gold * (.6 + p.y * 8.) + vec3(.5), ink(joint - .038));
    color = mix(color, black, ink(joint - .022));
    float gear = abs(joint - .031);
    float notch = cos(atan(p.y + .035, p.x) * 16.);
    color = mix(color, black, step(.4, notch) * ink(gear - .004));
    color = mix(color, gold, ink(joint - .009));
    return color;
  }

  void main() {
    float aspect = size.x / size.y;
    vec2 p = (gl_FragCoord.xy - .5 * size) / size.y;
    float pan = travel - .5;
    float scale = min(1., aspect * .88);
    vec2 pivot = vec2(.115 * aspect, .002) - look * .024 - vec2(pan * .10, .0);
    vec2 moon = vec2(-.235 * aspect, .24) - look * .007 + vec2(.03 * pan, .055 * pan);
    vec3 color = sky(p, moon);
    for (int i = 0; i < 3; ++i) {
      float layer = float(i);
      color = peaks(color, p + vec2((pan * .04 + look.x * .009) * (layer + 1.), .07), layer);
    }
    vec2 local = (p - pivot) / scale;
    color = station(color, local);
    color = scope(color, local, atan(moon.y - pivot.y, pivot.x - moon.x) + .035 * sin(.42 * time));
    vec2 near = p + vec2(.29 * pan, .324 + .039 * sin(p.x * 7.)) + look * .065;
    color = mix(color, vec3(.025, .063, .117), ink(forest(near, 28.)));
    color = mix(color, vec3(.009, .02, .06), ink(forest(near + vec2(.02, .123), 12.)));
    color *= 1. - .22 * smoothstep(.35, .68, length(p * vec2(1. / aspect, 1.)));
    pixel = vec4(color + (s3Hash(gl_FragCoord.xy) - .5) * .018, 1.);
  }
`)

export default { fragment }
