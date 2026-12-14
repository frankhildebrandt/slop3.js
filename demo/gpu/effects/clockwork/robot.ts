export const robot = /* wgsl */ `
  fn shaft(p: vec3f, a: vec3f, b: vec3f, r: f32) -> f32 {
    let v = b - a;
    let q = p - a;
    return length(q - v * saturate(dot(v, q) / dot(v, v))) - r;
  }
  fn drum(p: vec3f, radius: f32, half: f32) -> f32 {
    let d = vec2f(length(p.xy) - radius, abs(p.z) - half);
    return length(max(d, vec2f(0.))) + min(max(d.x, d.y), 0.);
  }

  fn visor(at: vec3f) -> vec3f {
    let q = at - vec3f(0., 1.36, .035);
    return vec3f(turn(rig.roll) * q.xy, q.z);
  }

  fn helmet(at: vec3f) -> vec2f {
    let p = visor(at);
    let q = vec3f(abs(p.x), p.yz);
    let hat = box(p, vec3f(.66, .295, .336)) - .182;
    var part = vec2f(hat, 1.);
    let strip = box(p - vec3f(0., 0., .42), vec3f(.619, .209, .076)) - .103;
    part = nearest(part, vec2f(strip, 2.));
    let rubber = box(p - vec3f(0., .004, .469), vec3f(.623, .199, .08)) - .079;
    part = nearest(part, vec2f(rubber, 3.));
    let lens = q - vec3f(.359, .015, .622);
    let eye = max(drum(lens, .18, .02), abs(lens.y) - (.016 + .17 * rig.open));
    part = nearest(part, vec2f(eye, 5.));
    let ear = drum((q - vec3f(.84, .0, 0.)).zyx, .259, .097);
    let cap = drum((q - vec3f(.96, .0, 0.)).zyx, .152, .037);
    part = nearest(part, vec2f(ear, 2.));
    part = nearest(part, vec2f(cap, 3.));
    let tip = vec3f(.43 + rig.roll, .91, 0.);
    let antenna = shaft(p, vec3f(.29, .451, 0.), tip, .023);
    part = nearest(part, vec2f(antenna, 4.));
    part = nearest(part, vec2f(length(p - tip) - .091, 6.));
    return part;
  }

  fn works(p: vec3f, l: Limb) -> vec2f {
    let q = p - vec3f(.81, .218, .04);
    let pin = vec3f(l.pin, .234);
    let rod = vec3f(0., l.height, .234);
    let wheel = drum(q, .224, .134);
    let axle = drum(q, .18, .153);
    var m = nearest(vec2f(wheel, 2.), vec2f(axle, 3.));
    m = nearest(m, vec2f(shaft(q, pin, rod, .039), 4.));
    m = nearest(m, vec2f(drum(q - pin, .06, .085), 2.));
    m = nearest(m, vec2f(box(q - rod, vec3f(.098, .038, .085)) - .009, 2.));
    let slide = drum((q - vec3f(0., .532, .234)).xzy, .126, .058);
    m = nearest(m, vec2f(slide, 3.));
    return nearest(m, vec2f(box(q - vec3f(0., .299, -.06), vec3f(.061, .286, .072)), 1.));
  }

  fn legs(p: vec3f, l: Limb) -> vec2f {
    let q = p - vec3f(.326, 0., 0.);
    let joint = vec3f(0., l.knee);
    let ankle = vec3f(0., l.ankle);
    let upper = shaft(q, vec3f(0.), joint, .092);
    let lower = shaft(q, joint, ankle, .074);
    let wheel = drum((q - joint).zyx, .154, .143);
    let hub = drum((q - joint).zyx, .085, .157);
    var best = nearest(vec2f(upper, 2.), vec2f(lower, 4.));
    best = nearest(best, nearest(vec2f(wheel, 1.), vec2f(hub, 2.)));
    let toe = vec3f(q.x, turn(l.pitch) * (q - ankle).yz);
    let boot = box(toe - vec3f(0., -.038, .091), vec3f(.159, .066, .223)) - .076;
    let sole = box(toe - vec3f(0., -.174, .087), vec3f(.205, .008, .275)) - .029;
    best = nearest(best, vec2f(boot, 1.));
    return nearest(best, vec2f(sole, 3.));
  }

  fn map(point: vec3f) -> vec2f {
    let p = point - vec3f(0., rig.bob, 0.);
    let q = vec3f(abs(p.x), p.yz);
    let l = rig.limbs[select(0u, 1u, p.x > 0.)];
    var m = vec2f(box(p - vec3f(0., .394, 0.), vec3f(.398, .232, .205)) - .144, 1.);
    let neck = drum((p - vec3f(0., .812, 0.)).xzy, .226, .13);
    m = nearest(m, vec2f(neck, 4.));
    let hub = p - vec3f(0., .395, .337);
    m = nearest(m, vec2f(drum(hub, .255, .059), 2.));
    m = nearest(m, vec2f(drum(hub, .196, .067), 3.));
    let hinge = drum((q - vec3f(0., .59, -.04)).zyx, .098, .852);
    m = nearest(m, vec2f(hinge, 2.));
    let axle = drum(q.zyx, .116, .45);
    m = nearest(m, vec2f(axle, 3.));
    if (p.y > .54) { m = nearest(m, helmet(p)); }
    if (p.y > -.25) { m = nearest(m, works(q, l)); }
    if (p.y < .42) { m = nearest(m, legs(q, l)); }
    return m;
  }
`
