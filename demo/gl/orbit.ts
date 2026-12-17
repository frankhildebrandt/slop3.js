import { sunlight } from '../../examples/webgl-solar-disc.js'
import { eclipse } from '../../examples/webgl-solar-eclipse.js'
import { highlights, reflections } from '../../examples/webgl-lens-ghosts.js'
import { streaks } from '../../examples/webgl-anamorphic-streak.js'
import { starlight } from '../../examples/webgl-starfield.js'
import { shapes } from './shapes.js'
import { rings } from './rings.js'
import { source } from './source.js'

const transit = source(shapes, sunlight, eclipse, /* glsl */ `
  vec2 starPosition() {
    float wide = smoothstep(.8, 1.8, size.x / size.y);
    vec2 p = mix(vec2(-.174, .277), vec2(-.46, .155), wide) + look * .027 + (travel - .5) * vec2(.084, -.09);
    return vec2(max(p.x, .162-.477*size.x/size.y), p.y);
  }

  vec3 star(vec2 p, vec3 sky) {
    vec2 q = p - starPosition();
    float radius = mix(.052, .083, smoothstep(.7, 1.6, size.x / size.y));
    vec3 sun = normalize(vec3(0., .275, 1.));
    vec3 shift = vec3(q.x, q.y * sun.z, -q.y * sun.y) * (.026 / radius);
    vec3 ray = normalize(sun + shift);
    vec2 offset = vec2(1.98, .56) * (dial.y - 1.);
    vec3 moon = normalize(sun + vec3(offset.x, offset.y * sun.z, -offset.y * sun.y) * .026);
    float occlusion = ink(length(q - offset * radius) - radius);
    vec3 disc = sunLight(ray, sun, .026, dial.x) * (1. - occlusion);
    float r = length(q) / radius;
    float energy = dial.x * (1. - smoothstep(.25, 1., dial.y));
    vec3 glow = vec3(1., .454, .113) * energy * (1.65 * exp(-r * 1.36) + .32 * exp(-r * .39));
    sky = mix(sky + glow, vec3(.005, .009, .025), occlusion);
    return eclipseSky(sky, ray, moon, smoothstep(.57, 1., dial.y) * dial.x) + disc;
  }
`)

const fragment = source(transit, highlights, /* glsl */ `
  void main() {
    vec2 p = (gl_FragCoord.xy - size * .5) / size.y;
    vec3 bright = flareSource(1.7 * star(p, vec3(0.)));
    float uncovered = 1. - smoothstep(.89, 1., dial.y);
    pixel = vec4(mix(bright, vec3(bright.r), .58) * uncovered, 1.);
  }
`)

const post = source(starlight, transit, rings, reflections, streaks, /* glsl */ `
  vec3 space(vec2 p) {
    vec2 dust = turn(.47) * (p + vec2(.05, -.18));
    float field = s3CloudShape(dust * vec2(3., 8.) + 1.4, 2.);
    float soft = exp(-abs(dust.y + .18 * (field - .5)) * 5.);
    vec3 cloud = mix(vec3(.051, .073, .26), vec3(.52, .072, .16), field * field);
    vec3 color = vec3(.003, .006, .022) + cloud * field * field * soft;
    color += vec3(.018, .092, .18) * exp(-length(p + vec2(-.54, .26)) * 3.);
    return color + nightStars(p * .72 + vec2(0., .18), .4, 1.4 + soft);
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / size;
    vec2 p = (uv - .5) * vec2(size.x / size.y, 1.);
    float wide = smoothstep(.66, 1.77, size.x / size.y);
    float pan = travel - .5;
    vec3 color = star(p, space(p - look * .009));
    vec2 center = mix(vec2(.013, -.027), vec2(.272, .045), wide) + (look * .092 + vec2(pan * .08, pan * .05)) * (.34+.66*wide);
    float radius = mix(.162, .246, wide) * (1. + pan * .28);
    radius = min(radius,(.474*size.x/size.y-abs(center.x))/2.1);
    vec2 q = turn(-.31 - .028 * sin(time * .14)) * (p - center) / radius;
    float opening = .31 + pan * .23 + .022 * sin(time * .25);
    color = planet(color, q, radius, opening, .22 + dial.x * (.93 - .57 * dial.y));
    vec2 moon = p - vec2(.52 * wide + .18, .284 + .078 * sin(time * .32));
    float r = length(moon) / .037;
    vec3 n = vec3(moon / .037, sqrt(max(0., 1. - r * r)));
    float sunlight = max(dot(n, normalize(vec3(-1., -.19, .03))), 0.) * (.14 + .94 * dial.x);
    vec3 rock = vec3(.012, .014, .029) + vec3(.71, .53, .38) * sunlight * (.5 + s3Noise(moon * 150.));
    color = mix(color, rock, ink(length(moon) - .037));
    float portrait = 1. - smoothstep(.74, 1.6, size.x / size.y);
    vec2 lens = .5 + (uv - .5) * (1. + .24 * portrait);
    color += ghosts(source, lens, dial.z * mix(3.8, 15., portrait));
    float beam = abs(p.y - starPosition().y);
    vec3 glare = streak(source, uv, .36) * (4.6 * exp(-beam * 211.) + .42 * exp(-beam * 54.));
    color += glare * vec3(.46, .86, 2.7) * dial.w;
    color *= 1. - .38 * smoothstep(.33, .72, length(uv - .5));
    pixel = vec4(sqrt(1. - exp(-max(color, 0.) * 1.19)) + (s3Hash(gl_FragCoord.xy) - .5) * .013, 1.);
  }
`)

export default { fragment, post }
