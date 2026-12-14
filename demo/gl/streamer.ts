/** Screen-space carp windsock. Its cloth bends progressively away from the tethered hoop. */
export const streamer = /* glsl */ `
  vec3 scales(vec2 uv, vec3 dye, vec3 cream) {
    vec2 grid = uv * vec2(9., 1.68);
    float row = floor(grid.x);
    grid.y += .5 * mod(row, 2.);
    vec2 q = vec2(fract(grid.x), fract(grid.y) - .5);
    float radius = length(vec2(q.x - .8, q.y * .88));
    float scallop = abs(radius - .58);
    float arch = (1. - smoothstep(.034, .069, scallop)) * (1. - step(.76, q.x));
    float fleck = 1. - smoothstep(.10, .15, length(q - vec2(.56, .0)));
    vec3 pigment = dye * (.86 + .14 * sin(row * 1.8 + floor(grid.y)));
    return mix(pigment, cream, .78 * arch + .35 * fleck);
  }

  vec3 carp(vec3 backdrop, vec2 xy, float width, float angle, float phase, vec3 dye) {
    vec3 ivory = vec3(1., .929, .72);
    vec3 gold = vec3(1., .673, .173);
    vec3 navy = vec3(.048, .067, .129);
    vec2 p = turn(-angle) * xy / width;
    float t = time * (1.75 + dial.z * 2.1) + phase;
    float along = clamp(p.x, 0., 1.);
    float flutter = sin(7.1 * along - t) + .38 * sin(15. * along - t * 1.37);
    p.y -= along * (.039 + .047 * dial.z) * flutter;
    float u = p.x;
    float hem = .095 + .069 * sin(3.12 * clamp(u + .05, .0, .95)) - .069 * along;
    float fork = smoothstep(.726, .99, u);
    hem += .114 * fork;
    float v = p.y / hem;
    float thread = min(line(p, vec2(-.19, .018), vec2(.0, .095)), line(p, vec2(-.19, .018), vec2(.0,-.095)));
    thread = min(thread, line(p, vec2(-.19, .018), vec2(-1.9, -.21)));
    backdrop = mix(backdrop, navy, ink(thread * width - .00064) * .73);
    if (u < -.05 || u > 1.04 || abs(p.y) > .25) return backdrop;

    float end = 1. - .161 * (1. - abs(v)) + .013 * sin(v * 12. + t);
    float start = -.031 * sqrt(max(0., 1. - v * v));
    float shape = max(max(u - end, start - u), abs(p.y) - hem);
    float crest = (u - .19) / .4;
    float fin = abs(p.y) - hem + .01 - .063 * sin(3.14159 * clamp(crest, 0., 1.));
    fin = max(fin,max(.0-crest,crest-1.)*.4);
    float rib = smoothstep(.2, .84, cos(crest * 61. - p.y * 32.));
    backdrop = mix(backdrop, mix(dye * .78, gold, .42 * rib), ink(width * fin));

    vec3 silk = mix(scales(vec2(u, v), dye, ivory), ivory, smoothstep(.54,.93,-v));
    if (u < .27 - .087 * v * v) {
      silk = mix(dye, ivory, smoothstep(.52, .78, -v + .17 * sin(17. * u)));
      float gill = abs(u + .087 * v * v - .243);
      silk = mix(silk, gold, 1. - smoothstep(.008,.014,gill));
      silk = mix(silk, navy, 1. - smoothstep(.002,.007,abs(gill - .017)));
    }
    if (u > .68) {
      float strip = abs(fract(3. * v + u * .52 + .1 * flutter) - .5);
      silk = mix(dye, ivory, smoothstep(.28, .39, strip));
      silk = mix(silk, gold, 1. - smoothstep(.008, .013, abs(u - .704)));
    }
    silk *= .97 + .16 * v - .22 * v * v + .065 * cos(25. * u - t * 1.5);
    silk = mix(silk, gold, ink((abs(shape) - .005) * width));
    vec2 eye = p - vec2(.119, .026);
    float e = length(eye);
    silk = mix(silk, navy, ink((e - .070) * width));
    silk = mix(silk, ivory, ink((e - .061) * width));
    silk = mix(silk, gold, ink((e - .048) * width));
    silk = mix(silk, navy, ink((length(eye + vec2(.009, 0.)) - .036) * width));
    silk = mix(silk, vec3(1.), ink((length(eye + vec2(.021,-.011)) - .01) * width));
    float ring = length(p * vec2(3.2, 1.));
    shape = min(shape, (ring - .096) * .41);
    silk = mix(silk, gold, ink((ring - .105) * width));
    silk = mix(silk, navy, ink((ring - .084) * width));
    return mix(backdrop, silk, ink(width * shape));
  }
`
