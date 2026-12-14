export const koi = /* wgsl */ `
  fn turn(a: f32) -> mat2x2f {
    return mat2x2f(cos(a), sin(a), -sin(a), cos(a));
  }

  fn scales(q: vec2f, width: f32, seed: f32) -> vec3f {
    let red = vec3f(1.33,.098,.009);
    let pearl = vec3f(1.16,1.05,.84);
    let ink = vec3f(.006,.019,.026);
    let kind = fract(seed * .31);
    let spots = skyNoise(q * 6.2 + seed) + .23 * skyNoise(q * 16.45 - seed);
    let pattern = smoothstep(.514,.56,spots);
    var col = mix(pearl, red, pattern);
    if (kind > .8) { col = mix(ink, red, smoothstep(.33,.48,spots)); }
    if (kind < .1) { col = mix(vec3f(.96,.238,.021), vec3f(1.3,.61,.062), spots); }
    if (kind > .25 && kind < .71 && spots > .846) { col = ink; }
    let rows = floor((q.y + 1.) * 26.);
    let scale = fract(vec2f(q.x * 27. + .5 * rows, q.y * 26.)) - .5;
    let edge = smoothstep(.35,.53,length(scale + vec2f(.0,.09)));
    let relief = 1. - .145 * edge * (1. - smoothstep(.26,.42,q.x));
    let back = sqrt(saturate(1. - pow(abs(q.y) / max(width,.001), 2.)));
    let dorsal = (1. - smoothstep(.0,.014,abs(q.y + .012))) * (1. - smoothstep(.17,.31,abs(q.x + .09)));
    col *= (.22 + .87 * back) * relief;
    col += vec3f(.54,.48,.35) * (dorsal * .65 + .33 * exp(-abs(q.y + .061)*42.));
    let eye = length(vec2f(q.x - .396, abs(q.y) - .121));
    if (eye < .029) { col = select(ink, pearl, eye > .023 || eye < .006); }
    return col * vec3f(1.1, .94, .92);
  }

  fn carp(point: vec2f, phase: f32, seed: f32, size: f32, base: vec3f) -> vec3f {
    var q = point / size;
    if (abs(q.x) > 1.04 || abs(q.y) > .59) { return base; }
    let swing = sin(phase + 4.1 * q.x);
    q.y += .21 * swing * pow(saturate(.49 - q.x), 2.);
    let axial = .55 + q.x;
    let tail = 1. - smoothstep(.0, .68, axial);
    let arc = sqrt(saturate(1. - pow(abs(q.x + .06) / .62, 2.)));
    let width = max(.041, .21 * arc * (1. - .84 * tail));
    if (q.x < .56 && q.x > -.664 && abs(q.y) < width) {
      return scales(q,width,seed);
    }
    let fork = abs(q.y) - .053;
    let fluke = q.x < -.57 && q.x > -.91 - .57 * fork && fork < (-q.x - .65) * .59
      && abs(q.y) > max(0., -.98 * (q.x + .842));
    let wing = turn(.43 + .16 * swing) * vec2f(q.x - .019, abs(q.y) - .203);
    let fin = length(wing * vec2f(5.14, 13.4)) < 1.;
    if (fluke || fin) {
      let ribs = cos(57. * atan2(abs(q.y), q.x - select(-.55, .22, fin)));
      return mix(base, vec3f(.97,.692,.483), .56 + ribs * .18);
    }
    if (length(q * vec2f(1.61,4.34) - vec2f(.029,.17)) < 1.) { return base * .74; }
    return base;
  }

  fn school(at: vec2f, dir: vec2f, base: vec3f) -> vec3f {
    var col = base;
    for (var i = 0; i < 6; i++) {
      let seed = f32(i);
      let outer = i >= 2;
      let start = select(3.142 * seed, 1.571 * seed + .161, outer);
      let a = start + select(.46, -.286, outer) * u.time + u.travel * .93;
      let depth = .23 + .056 * (5. - seed);
      let p = at + dir * depth;
      let orbit = select(.83,1.77,outer) + .127 * sin(1.2 * u.time + seed);
      let center = turn(a) * vec2f(orbit,0.);
      let course = a + select(1.571,-1.571,outer) + .16 * cos(u.time * 2.3 + seed);
      let q = turn(-course) * (p - center);
      let fish = carp(q, u.time * 4.2 + seed, seed, .79 + .34 * hash(vec2f(seed,5.)), col);
      col = mix(col, fish, 1. - depth * .34);
    }
    return col;
  }
`
