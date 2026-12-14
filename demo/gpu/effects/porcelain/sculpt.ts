export const sculpt = /* wgsl */ `
  fn turn(a: f32) -> mat2x2f { return mat2x2f(cos(a), sin(a), -sin(a), cos(a)); }
  fn local(v: vec3f) -> vec3f {
    let p = turn(.09 * sin(u.time * .42) + .055 * u.look.x) * v.xy;
    let side = turn((u.travel - .5) * 1.1 + u.look.x * .36 + .18 * sin(u.time * .57)) * vec2f(p.x, v.z);
    let yz = turn(-.035 + .2 * u.look.y + .075 * cos(u.time * .53)) * vec2f(p.y, side.y);
    return vec3f(side.x, yz);
  }

  fn meld(x: f32, y: f32, radius: f32) -> f32 {
    let k = saturate(.5 + .5 * (y - x) / radius);
    return mix(y, x, k) - radius * k * (1. - k);
  }

  fn almond(q: vec2f) -> f32 {
    let x = q.x - .4;
    let y = q.y - .067 - .245 * x + .24 * x * x;
    return length(vec2f(x * .59, abs(y) + .114)) - .181;
  }

  fn muzzle(q: vec3f) -> f32 {
    let bridge = length((q - vec3f(0., -.067, .445)) * vec3f(1.,.68,.92)) - .123;
    let cheek = length((q - vec3f(.12,-.25,.403)) * vec3f(1.,1.16,1.)) - .182;
    let nose = length((q - vec3f(0.,-.197,.555)) * vec3f(.82,1.,1.)) - .083;
    return meld(nose, meld(bridge, cheek, .089), .038);
  }

  fn shape(p: vec3f) -> f32 {
    let q = vec3f(abs(p.x), p.yz);
    let chin = smoothstep(.18, .95, -q.y);
    let face = (length((q + vec3f(0.,.044,0.)) / vec3f(.92 - chin * .157,.855,.498)) - 1.) * .486;
    let axis = vec3f(.32,.628,-.07);
    let offset = q - vec3f(.505,.437,-.015);
    let along = saturate(dot(offset, axis) / dot(axis, axis) + .019);
    let ear = length((offset - axis * along) * vec3f(.92,1.,1.34)) - mix(.301,.049,along);
    var clay = meld(face, ear, .125);
    if (q.z > .1 && q.y < .35) { clay = meld(clay, muzzle(q), .093); }
    clay = -meld(-clay, almond(q.xy), .026);
    return clay;
  }

  fn porcelainNormal(p: vec3f) -> vec3f {
    let v = vec2f(.001, -.001);
    return normalize(v.xyy * shape(p + v.xyy) + v.yyx * shape(p + v.yyx) +
      v.yxy * shape(p + v.yxy) + v.xxx * shape(p + v.xxx));
  }

  fn hit(o: vec3f, d: vec3f) -> f32 {
    let start = .95;
    var t = start;
    for (var i = 0; i < 72; i++) {
      let distance = shape(o + d * t);
      if (distance < .00057) { return t; }
      t += distance * .76;
      if (t > 3.14) { break; }
    }
    return 4.;
  }
`
