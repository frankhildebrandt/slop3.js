/** Distances to the timber body, roof, gallery and four rotating sails in mill coordinates. */
export const mill = /* glsl */ `
  vec2 vane(vec2 p) {
    float a = time * (.14 + dial.w * .58) - .2;
    vec2 v = turn(a) * p;
    if (abs(v.x) > abs(v.y)) v = vec2(-v.y, v.x);
    return v.y < 0. ? -v : v;
  }

  vec4 millParts(vec2 p) {
    float width = .199 - p.y * .124;
    float tower = max(abs(p.x) - width, abs(p.y + .61) - .55);
    float cap = length((p + vec2(0., .053)) * vec2(.98, 1.3)) - .241;
    float roof = min(cap, box(p + vec2(0., .108), vec2(.255, .026)));
    float boards = box(p + vec2(0., .703), vec2(.402, .021));
    float rail = box(p + vec2(0., .567), vec2(.403, .009));
    float picket = max(abs(mod(p.x + .0275, .055) - .0275) - .006, abs(p.y + .635) - .069);
    float brace = line(vec2(abs(p.x), p.y), vec2(.38, -.71), vec2(.266, -.9)) - .013;
    float deck = min(min(boards, rail), min(brace, max(picket, abs(p.x) - .399)));
    vec2 v = vane(p);
    float spar = max(abs(v.x) - .018, v.y - 1.025);
    float sail = box(v - vec2(.061, .61), vec2(.075, .39));
    float bars = min(abs(fract(v.y * 18.) - .5) / 18., abs(fract(v.x * 24.) - .5) / 24.);
    float holes = max(.005 - bars, .025 - abs(v.x));
    float lattice = max(min(.51 - v.y, holes), sail);
    float rotor = min(min(spar, lattice), length(p) - .09);
    return vec4(tower, roof, deck, rotor);
  }

  float millShadow(vec4 d) {
    return min(min(d.x,d.y), min(d.z,d.w));
  }

  vec3 timber(vec3 sky, vec2 p, vec4 d, float aa) {
    vec3 oak = vec3(.144, .076, .071);
    vec3 cream = vec3(1., .79, .49);
    float x = p.x / (.199 - min(0., p.y) * .124);
    float light = .16 + .84 * pow(clamp(.49 - x * .53, 0., 1.), 2.);
    float grain = .91 + .16 * s3Noise(p * vec2(26., 128.));
    float seam = smoothstep(.44, .49, abs(fract(p.y * 30.) - .5));
    vec3 paint = mix(vec3(.12, .35, .31), cream, 1. - step(-.71, p.y));
    vec3 wall = (vec3(.045, .075, .128) + paint * light) * grain * (1. - seam * .19);
    wall += vec3(1., .41, .12) * exp(-abs(x + .98) * 11.) * .78;
    vec2 window = p + vec2(.087, .36);
    float frame = box(window, vec2(.055, .079));
    wall = mix(wall, cream, 1. - smoothstep(.0, .008, frame));
    wall = mix(wall, oak, 1. - smoothstep(-.016, -.009, frame));
    wall += vec3(.76, .28, .05) * step(frame, -.02) * step(.006, min(abs(window.x), abs(window.y)));
    wall = mix(wall, oak, 1. - smoothstep(-aa, aa, box(p - vec2(.04, -1.09), vec2(.069, .153))));
    sky = mix(sky, wall, 1. - smoothstep(-aa, aa, d.x));
    vec3 roof = mix(oak, vec3(.96, .26, .07), light) * (.83 + .17 * step(fract(p.y * 33.), .84));
    sky = mix(sky, roof, 1. - smoothstep(-aa, aa, d.y));
    sky = mix(sky, oak * (1.2 + light), 1. - smoothstep(-aa, aa, d.z));
    vec2 v = vane(p);
    vec3 linen = mix(vec3(.58, .201, .071), cream, .58 + .18 * sin(v.y * 113.));
    vec3 blade = v.x > .018 && v.y > .50 ? linen : oak;
    blade = mix(blade, vec3(.89,.32,.135), step(.98, v.y));
    sky = mix(sky, blade, 1. - smoothstep(-aa, aa, d.w));
    return mix(sky, vec3(.7,.40,.16) * (1. - p.x * 5.), 1. - smoothstep(.049, .059, length(p)));
  }
`
