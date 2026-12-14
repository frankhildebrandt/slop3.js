/** Backlit leaves, a double ring of folded petals and a textured disk of pollen. */
export const garden = /* glsl */ `
  void flower(inout vec4 scene, vec2 p, float scale, float z, vec3 tint) {
    p = vec2(p.x, p.y * 1.26) / scale;
    float r = length(p);
    if (r > 1.05) return;
    float a = atan(p.y, p.x);
    for (int i = 0; i < 2; i++) {
      float layer = float(i);
      float u = a * 2.387324 + layer * .5;
      float seed = s3Hash(vec2(floor(u), z));
      float fold = fract(u) - .5 + .072 * sin(11. * r + seed * 7.);
      float len = .866 + .17 * seed - .22 * layer;
      vec2 q = vec2(fold * (1.32 + .35 * layer), (r - len * .53) / (.48 * len));
      float edge = length(q) - 1.;
      float stria = sin(95. * fold + 9. * r) * .044 + .04 * sin(229. * fold);
      vec3 color = tint * (.38 + r * .57 + stria + .29 * seed + .16 * cos(fold * 10.)) * (.75 + .23 * layer);
      color += vec3(.95,.55,.37) * pow(r, 4.) * (.68 + .28 * sin(12. * fold));
      color += vec3(.69,.34,.23) * exp(-abs(edge) * 21.);
      color *= .21 + .79 * smoothstep(.124, .52, r);
      scene = mix(scene, vec4(color, z + p.y * .24 - layer * .056), ink(edge * scale * .18));
    }
    if (r > .29) return;
    float turns = a / 6.283185;
    vec2 grain = vec2(13. * turns + 25. * r, 21. * turns - 16. * r);
    grain.x += .5 * mod(floor(grain.y), 2.);
    float seed = s3Hash(floor(grain));
    vec2 bud = fract(grain) - .5;
    float bead = length(bud);
    float pollen = (1. - smoothstep(.18, .5, bead)) * (.5 + seed);
    vec3 core = mix(vec3(.41,.046,.004), vec3(1.21,.51,.025), seed);
    core += vec3(.37,.24,.035) * falloff((bud - .087) * 6.);
    core *= .54 + .96 * pollen + 1.4 * (p.x + p.y);
    core += vec3(.86,.51,.045) * smoothstep(.112,.2,r) * (.57 + .46 * pollen);
    scene = mix(scene, vec4(core,z - .12), ink((r - .193 - .027 * seed) * scale));
    float fringe = a * 9.55;
    float dist = r - (.212 + .049 * s3Hash(vec2(floor(fringe),z)));
    float tip = length(vec2(dist, .026 * (fract(fringe) - .5)));
    scene = mix(scene, vec4(1.15,.68,.068,z - .155), ink((tip - .01) * scale));
  }

  vec3 foliage(vec2 p) {
    vec2 off = p - vec2(.46,.33);
    float haze = falloff(off * 1.9);
    vec3 color = mix(vec3(.003,.04,.06), vec3(.078,.36,.245), haze);
    for (int i = 0; i < 3; i++) {
      float k = float(i);
      vec2 cell = turn(.53 + k * 2.01) * p * (4.6 - k) + k * 13.5;
      cell.x += .047 * sin(time + 1.7 * cell.y);
      float seed = s3Hash(floor(cell));
      vec2 leaf = turn(seed * 2.8) * (fract(cell) - .5);
      float spine = abs(leaf.x) + .72 * leaf.y * leaf.y;
      float veins = .13 * cos(55. * (leaf.y - abs(leaf.x) * .87)) + .3 * exp(-abs(leaf.x) * 87.);
      vec3 tint = mix(vec3(.002,.082,.068), vec3(.28,.53,.046), seed * seed);
      color = mix(color, tint * (.58 + veins + haze), 1. - smoothstep(.134,.235,spine));
    }
    float shafts = s3Noise(vec2(19. * (off.x - off.y * .72) + .23 * time, 1.));
    color += vec3(.76,.64,.26) * haze * (.125 + .59 * shafts);
    float ray = atan(off.y - .22, off.x - .09);
    color += vec3(.88,.79,.35) * pow(.5 + .5 * sin(68. * ray + 2. * sin(41. * ray)), 3.) * (.15 + haze) * .23;
    for (int i = 0; i < 3; i++) {
      float layer = float(i);
      vec2 cell = p * (5. + 6. * layer) + vec2(.048 * time, 5.4 * layer - .09 * time);
      float seed = s3Hash(floor(cell));
      float r = length(fract(cell) - .5 + .42 * (vec2(seed, fract(seed * 18.6)) - .5));
      float bokeh = 1. - smoothstep(.155, .212, r);
      color += vec3(.82,.98,.45) * (bokeh + .45 * exp(-abs(r - .19) * 72.)) * pow(seed, 3.) * (.14 + haze);
    }
    return color;
  }
`
