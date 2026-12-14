import { current } from '../../examples/webgl-water-waves.js'
import { rain } from '../../examples/webgl-rain-rings.js'
import { foam } from '../../examples/webgl-wind-foam.js'
import { sunlight } from '../../examples/webgl-caustics.js'
import { source } from './source.js'
import { shapes } from './shapes.js'

const fragment = source(current, rain, foam, sunlight, shapes, /* glsl */ `
  float seed(vec2 p) {
    vec3 q = fract(p.xyx * vec3(.1031, .1030, .0973));
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }

  vec3 pebbles(vec3 color, vec2 p) {
    vec2 id = floor(p);
    float a = seed(id), b = seed(id + 8.);
    vec2 q = turn(a * 5.) * (fract(p) - .5 + .24 * (vec2(a, b) - .5));
    q.y *= 1. + .6 * b;
    float r = .22 + .15 * a;
    float shade = 1. - smoothstep(r, r + .084, length(q + vec2(-.025, .036)));
    color *= 1. - .42 * shade;
    float face = sqrt(max(0., 1. - dot(q, q) / (r * r)));
    vec3 tint = mix(vec3(.029, .32, .31), vec3(.39, .73, .59), b);
    vec3 stone = tint * (.53 + face * .53 + .46 * q.y - q.x);
    stone += vec3(.04, .14, .16) * falloff((q - vec2(-.08, .09)) * 12.);
    return mix(color, stone, 1. - smoothstep(r - .02, r + .02, length(q)));
  }

  vec3 pond(vec2 p, vec2 hull, vec2 slope) {
    vec2 q = p * vec2(1., 1.42) + slope * .042;
    vec3 floorColor = mix(vec3(.006, .25, .36), vec3(.08, .72, .68), .5 + p.y);
    vec3 stones = pebbles(floorColor, q * 6.5);
    float bank = smoothstep(.3, .83, length(q + vec2(.05, -.14)));
    floorColor = mix(floorColor, pebbles(stones, q * 3.54 + .45), .24 + .7 * bank);
    vec3 rays = poolLight(q * 6., 2., time, 1.37 * dial.w);
    rays += poolLight(q.yx * 8. + .3, 2., time + 1.52, .82 * dial.w);
    float swell = sin(24. * q.x + 31. * q.y - time * 2.) * .37 + slope.x * 1.22;
    float white = breakers(q * 17., swell, dial.z, time);
    float glitter = smoothstep(.078, .18, slope.x - slope.y * .6);
    vec3 color = floorColor + rays + vec3(.5, .83, .87) * (white + .58 * glitter);
    vec2 wake = hull + .034 * slope;
    wake.y += .096;
    float r = length(wake * vec2(.91, 2.4));
    float edge = abs(r - .23 - .015 * sin(5. * time + 23. * wake.x));
    color += vec3(.57, .82, .87) * exp(-210. * edge) * (.45 + .48 * dial.x);
    color *= 1. - .69 * falloff((wake - vec2(.026, -.042)) * vec2(4.4, 12.7));
    color += vec3(.63, .038, .004) * falloff((wake - vec2(.01, -.09)) * vec2(6.2, 9.)) * (.3 + 4. * abs(slope.y));
    return color;
  }

  vec3 petals(vec3 color, vec2 p) {
    vec2 flow = turn(.39) * (p * vec2(3.6, 5.5) + vec2(.23, .096) * time);
    float id = seed(floor(flow));
    if (id < .58) return color;
    vec2 q = turn(id * 7. + time * .39) * (fract(flow) - .5 + vec2(.28 * sin(id * 17.), .25 * cos(.44 * time + id * 8.)));
    q.y += .85 * q.x * q.x;
    float r = length(q * vec2(.55, 1.)) + .14 * abs(q.x) - .067;
    vec3 leaf = mix(vec3(1., .42, .28), vec3(.93, .94, .32), (id - .58) * 2.35);
    leaf *= .86 + .33 * smoothstep(-.009, .009, q.y);
    leaf += .18 * ink(abs(q.y) - .004);
    color *= 1. - .55 * falloff((q + vec2(-.025, .043)) * vec2(8.6, 12.));
    return mix(color, leaf, ink(r * .18));
  }

  float edge(vec2 p, vec2 a, vec2 b) {
    vec2 d = normalize(b - a);
    return dot(p - a, vec2(-d.y, d.x));
  }

  void fold(inout vec3 color, vec2 p, vec2 a, vec2 b, vec2 c, vec3 paper) {
    float dir = sign(edge(c, a, b));
    vec3 d = dir * vec3(edge(p, a, b), edge(p, b, c), edge(p, c, a));
    float crease = min(min(d.x, d.y), d.z);
    float tooth = seed(floor(gl_FragCoord.xy)) - .5;
    vec3 tint = paper * (.84 + p.y * .43 + tooth * .064) + .17 * exp(-abs(crease) * 268.);
    color = mix(color, tint, ink(-crease));
  }

  vec3 origami(vec3 color, vec2 p) {
    vec2 left = vec2(-.35, .076), right = vec2(.35, .076);
    vec2 a = vec2(-.19, -.116), b = vec2(.19, -.116);
    vec2 back = vec2(0., .021), front = vec2(.0, -.041);
    vec2 tip = vec2(.004, .226), seam = vec2(.006, -.056);
    vec3 cream = vec3(1.09, 1., .81), red = vec3(1.19, .16, .096);
    fold(color, p, left, a, back, red * .66);
    fold(color, p, right, b, back, red * .38);
    fold(color, p, back, a, b, red * .38);
    fold(color, p, vec2(-.204, -.066), tip, seam, cream * 1.1);
    fold(color, p, seam, tip, vec2(.18, -.061), cream * vec3(.93, .76, .73));
    fold(color, p, front, a, b, red * .77);
    fold(color, p, left, front, a, red);
    fold(color, p, front, right, b, red * .88);
    fold(color, p, left, a, vec2(-.108, -.085), red * .85);
    fold(color, p, front, b, vec2(.236, -.059), red * .69);
    float lip = min(line(p, left, front), line(p, front, right));
    return mix(color, cream, ink(lip - .0024));
  }

  void main() {
    float aspect = size.x / size.y;
    vec2 p = (gl_FragCoord.xy - size * .5) / size.y;
    vec2 center = vec2((travel - .5) * .18 * min(1., aspect) + .027 * sin(.47 * time), .063 + .011 * sin(time * 2.3));
    center += vec2(0., .05 * (1. - smoothstep(.64, 1.34, aspect)));
    float scale = min(.98, aspect * 1.04);
    vec2 hull = turn(.094 + .047 * sin(1.74 * time) + .24 * look.x) * (p - center + look * .018) / scale;
    vec2 world = p + vec2(.35 * travel, .03 * travel) + look * .042;
    vec2 point = world * vec2(11., 15.);
    vec2 waves = pondSlope(point, time, dial.x);
    vec2 slopes = rainSlope(waves, point * .31, dial.y, time);
    vec3 color = pond(world, hull, slopes);
    color += vec3(.45, .73, .83) * smoothstep(.022, .14, length(slopes - waves));
    color = petals(color, world);
    color *= 1. - .49 * falloff((hull + vec2(0., .117)) * vec2(4.3, 47.));
    color = origami(color, hull);
    color *= 1. - .26 * smoothstep(.25, .66, length(p * vec2(1. / aspect, 1.)));
    pixel = vec4(color, 1.);
  }
`)

export default { fragment }
