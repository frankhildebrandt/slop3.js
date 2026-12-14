export const garden = /* wgsl */ `
  fn stones(p: vec2f) -> vec4f {
    let grid = p + vec2f(skyNoise(p * 1.14), skyNoise(p * 1.7 + .93)) * .35;
    let cell = floor(grid);
    var closest = vec3f(0.,0.,9.);
    var seed = .0;
    var next = 9.;
    for (var i = -1; i <= 1; i++) {
      for (var j = -1; j <= 1; j++) {
        let n = cell + vec2f(f32(i),f32(j));
        let c = n + vec2f(hash(n),hash(n + 6.1)) * .76 + .12;
        let d = (grid - c) * vec2f(.86,1.);
        let r = length(d);
        if (r < closest.z) {
          next = closest.z;
          seed = hash(n + 2.42);
          closest = vec3f(d,r);
        } else { next = min(next, r); }
      }
    }
    let grit = skyNoise(p * 74.);
    let moss = skyCloud(p * 3.57 + seed, .5);
    let rough = (skyNoise(p * 12.) - .5) * .064 + grit * .017;
    let margin = min(next - closest.z, .74 - closest.z) + rough;
    let m = smoothstep(.018, .116, margin);
    let shade = saturate(.52 - dot(closest.xy,vec2f(1.14,1.02)) + .83 * rough);
    let gneiss = mix(vec3f(.035,.044,.061), vec3f(.248,.202,.138), seed);
    let rock = gneiss * (.12 + shade * 1.31 + .21 * grit) * (.26 + .74 * m);
    let cracks = smoothstep(.52, .76, moss + .077 * grit + .21 * (1. - m));
    let green = vec3f(.079,.137,.018) * (.23 + 1.3 * shade + .43 * grit);
    let rim = .15 * shade * (1. - smoothstep(.09,.24,margin));
    return vec4f(mix(rock + rim, green, cracks) * (.34 + .66 * m), m * (.53 + .45 * seed));
  }

  fn bloom(p: vec2f) -> vec3f {
    let a = atan2(p.y,p.x);
    let r = length(p);
    var color = vec3f(.83,.076,.14);
    for (var i = 0; i < 3; i++) {
      let layer = f32(i);
      let f = cos(a * (10. - layer) + layer * 4.);
      let edge = .91 - .211 * layer + .091 * f;
      if (r < edge) {
        let petal = saturate(r / edge + .22 * f);
        color = mix(vec3f(.74,.057,.172),vec3f(1.43,.84,.82),petal);
      }
    }
    if (r < .186 + .028 * sin(a*12.)) { color = vec3f(1.7,.64,.051); }
    return color;
  }

  fn lily(point: vec2f, radius: f32, seed: f32, flower: bool, base: vec3f) -> vec3f {
    let p = turn(seed + .081 * sin(.68*u.time+seed)) * point / radius;
    let r = length(p);
    if (r > 1.23) { return base; }
    let a = atan2(p.y, p.x);
    let light = .62 + .21 * sin(2. * a) - .21 * p.y + .061 * skyNoise(p * 19.);
    let contour = 1. + .025 * cos(a*14.) + .018 * sin(a*32.);
    var col = base * (.43 + .57 * smoothstep(.85,1.23,r));
    if (r < contour && abs(a) > .193) {
      let vein = pow(saturate(.5 + .5 * cos(a * 17. + .7 * sin(7.*r))), 11.);
      let tone = vec3f(.165,.475,.053) * light + vec3f(.147,.14,.016) * vein * (1.-r);
      col = tone + vec3f(.274,.38,.046) * smoothstep(contour - .054, contour, r);
      let drop = length(p - vec2f(.047,.57));
      if (drop < .066) { col = tone * .48 + .73 * exp(-48. * length(p - vec2f(.022,.546))); }
    }
    if (flower) {
      let local = (p + vec2f(.133,.026)) * 1.81;
      let edge = .91 + .091 * cos(10. * atan2(local.y,local.x));
      if (length(local) < edge) { return bloom(local); }
    }
    return col;
  }

  fn lilies(p: vec2f, base: vec3f) -> vec3f {
    let q = p + vec2f(.043 * sin(.62 * u.time), .041 * cos(.36 * u.time));
    var col = lily(q + vec2f(2.13, .57), .62, 2.9, false, base);
    col = lily(q + vec2f(1.7, 1.72), .45, 1.1, false, col);
    col = lily(q + vec2f(1.42, 1.09), .608, .57, true, col);
    col = lily(q - vec2f(1.86, .91), .42, 4.1, false, col);
    col = lily(q - vec2f(1.43, 1.24), .47, 5.6, true, col);
    col = lily(q - vec2f(.91, 1.67), .26, 1.7, false, col);
    return lily(q - vec2f(2.38, .11), .26, 2.1, false, col);
  }
`
