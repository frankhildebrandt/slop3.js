export const deck = /* wgsl */ `
  const hub = vec3f(-.65, .0, .0);
  const pivot = vec3f(1.32, .36, -.93);

  fn spindle(p: vec3f, r: f32, height: f32) -> f32 {
    let d = vec2f(length(p.xz) - r, abs(p.y) - height);
    return length(max(d,vec2f(0.))) + min(max(d.x,d.y),0.);
  }

  fn axis(a: f32) -> mat2x2f {
    return mat2x2f(cos(a), sin(a), -sin(a), cos(a));
  }

  fn armSpace(p: vec3f) -> vec3f {
    let q = p - pivot;
    let a = -.51 - u.travel * .26 + .008 * sin(.73 * u.time);
    let s = axis(a) * q.xz;
    return vec3f(s.x, q.y, s.y);
  }

  fn player(p: vec3f) -> vec2f {
    let center = p - hub;
    let side = spindle(center - vec3f(0., .061, 0.), 1.375, .065);
    let rim = spindle(center - vec3f(0., .136, 0.), 1.376, .014);
    let lp = spindle(center - vec3f(0., .156, 0.), 1.331, .014);
    var obj = nearest(vec2f(side, 6.), vec2f(rim, 4.));
    obj = nearest(obj, vec2f(lp, 5.));
    return nearest(obj, vec2f(spindle(center - vec3f(0., .185, 0.), .049, .047) - .006, 4.));
  }

  fn needle(p: vec3f) -> vec2f {
    let a = armSpace(p);
    let seat = spindle(a + vec3f(.0,.218,.0), .241, .14);
    let ring = spindle(a + vec3f(0.,.134,.0), .266, .018);
    var m = nearest(vec2f(seat, 2.), vec2f(ring, 4.));
    let bar = spindle(a.xzy - vec3f(0.,.51,0.), .036, .946);
    let weight = spindle(a.xzy + vec3f(0.,.316,0.), .128, .152);
    let joint = spindle(a, .144, .114);
    m = nearest(m, vec2f(min(bar,min(weight,joint)), 4.));
    let pivotTop = spindle(a - vec3f(.0,.122,.0), .11, .006);
    m = nearest(m, vec2f(pivotTop, 2.));
    let tip = a - vec3f(0., -.028, 1.5);
    let cartridge = box(tip, vec3f(.066, .034, .179)) - .018;
    let nub = box(tip + vec3f(0.,.093,-.083), vec3f(.052,.042,.068)) - .006;
    m = nearest(m, vec2f(cartridge, 3.));
    return nearest(m, vec2f(nub, 2.));
  }

  fn dashboard(p: vec3f) -> vec2f {
    let q = p - vec3f(1.468, .016, .397);
    let local = vec3f(abs(q.x) - .29, q.yz);
    let casing = box(local, vec3f(.256, .034, .193)) - .013;
    let screenD = box(local - vec3f(0.,.047,0.), vec3f(.232, .009, .169)) - .009;
    var panel = nearest(vec2f(casing, 2.), vec2f(screenD, 7.));
    let dial = vec3f(abs(abs(q.x)-.281)-.157,q.y-.059,q.z-.636);
    panel = nearest(panel, vec2f(spindle(dial, .102, .074) - .004, 4.));
    panel = nearest(panel, vec2f(spindle(dial - vec3f(0.,.08,0.), .089, .005), 2.));
    let power = vec3f(abs(q.x) - .491, q.y - .004, q.z + .426);
    panel = nearest(panel, vec2f(spindle(power, .052, .031), 8.));
    let pad = vec3f(abs(q.x) - .164, q.y - .008, q.z + .43);
    return nearest(panel, vec2f(box(pad, vec3f(.118, .028, .067)) - .006, 3.));
  }

  fn map(p: vec3f) -> vec2f {
    let caseD = box(p + vec3f(0.,.21,0.),vec3f(2.17,.119,1.46)) - .082;
    var m = vec2f(caseD, 1.);
    let plate = box(p + vec3f(.0,.022,.0),vec3f(2.126,.018,1.4)) - .012;
    m = nearest(m, vec2f(plate, 9.));
    m = nearest(m, player(p));
    m = nearest(m, dashboard(p));
    m = nearest(m, needle(p));
    return nearest(m, vec2f(p.y + .478, 10.));
  }
`
