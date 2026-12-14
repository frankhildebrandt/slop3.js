export const record = /* wgsl */ `
  fn label(point: vec2f) -> vec3f {
    let p = point * 2.54;
    let r = length(p);
    var color = mix(vec3f(.97,.048,.014), vec3f(1.,.33,.027), 1. - smoothstep(-.58,.7,p.y));
    let sunrise = length(p - vec2f(.0,-.08)) < .655;
    if (sunrise) { color = vec3f(1.,.67,.19); }
    let range = .12 - .41 * abs(sin(p.x * 5. + 1.)) + .18 * sin(4.61 * p.x);
    if (p.y > range) { color = vec3f(.013,.092,.142); }
    if (p.y > .12 + .14 * sin(p.x * 7.)) { color = vec3f(.009,.021,.044); }
    if (p.y > .38 && p.y < .63 && abs(p.x) < .55 && fract(p.y * 21.) < .48) {
      color = vec3f(.8,.57,.27);
    }
    if (abs(r - .94) < .009 || abs(r - .79) < .007) { color = vec3f(.94,.66,.22); }
    if (r > .996) { color = vec3f(.015,.011,.024); }
    return color * (.83 + hash(floor(283. * p)) * .23);
  }

  fn disc(p: vec2f, ray: vec3f) -> vec3f {
    let r = length(p);
    let spin = u.time * 3.49;
    let local = axis(-spin) * p;
    if (r < .404) { return label(local); }
    let theta = atan2(p.y, p.x);
    let phase = r * 478. + 1.45 * sin(theta - spin);
    let pitch = clamp(1. - fwidth(phase) / 5., 0., 1.);
    let bands = .7 + .1 * cos(r * 53.) + .07 * cos(r * 216.) + .29 * pitch * sin(phase);
    let soft = .5 + .5 * cos(2. * theta + 1.73 + .55 * ray.x);
    let bright = pow(soft, 10.);
    let rainbow = .55 + .45 * cos(vec3f(.1,2.1,4.3) + r * 8.3 - theta * 3.6 + .21 * sin(spin));
    let white = pow(soft, 82.) * vec3f(.21,.26,.3);
    let gleam = (white + rainbow * bright * .36) * bands;
    var col = vec3f(.012,.017,.029) * bands + gleam;
    let gaps = fract(r * 5.34 + .11);
    if (gaps < .037 || r < .513 || r > 1.294) { col *= .33; }
    if (r > 1.318) { col += vec3f(.062,.051,.045); }
    return col;
  }

  fn meters(at: vec3f) -> vec3f {
    let channel = select(0., 1., at.x > 1.468);
    let p = (at.xz - vec2f(1.178 + channel * .58, .397)) * vec2f(4.22, -5.79);
    let q = p - vec2f(0., -1.07);
    let r = length(q);
    let a = atan2(q.x, q.y);
    let ink = select(vec3f(.061,.018,.008), vec3f(.72,.026,.003), a > .31);
    var plate = vec3f(1.78,.72,.169) * (1.1 - .24 * dot(p, p));
    if (abs(a) < .625) {
      let mark = abs(fract(a * 16. - .5) - .5);
      if (r > 1.13 && r < 1.42 && (mark < .14 || r < 1.19)) { plate = ink; }
      if (r > 1.44 && r < 1.56 && abs(fract(a * 4. - .5) - .5) < .18) { plate = ink; }
    }
    let beat = u.time * 7.4 + channel * .29;
    let dial = .38 * sin(beat) + .12 * sin(beat * 2.1) - .047;
    if (abs(a - dial) * r < .023 && r < 1.51) { plate = vec3f(.019,.006,.001); }
    if (r < .35) { plate = vec3f(.013,.017,.022); }
    return plate + .15 * smoothstep(.22, .32, p.y - p.x * .29);
  }
`
