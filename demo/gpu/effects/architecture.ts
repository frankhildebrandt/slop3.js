/** Scene-specific map returns the distance to the nearest surface and a material index. */
export const architecture = /* wgsl */ `
  fn box(p: vec3f, half: vec3f) -> f32 {
    let q = abs(p) - half;
    return length(max(q, vec3f(0.))) + min(max(q.x, max(q.y, q.z)), 0.);
  }

  fn nearest(a: vec2f, b: vec2f) -> vec2f {
    return select(a, b, b.x < a.x);
  }

  fn trace(eye: vec3f, ray: vec3f) -> vec2f {
    var t = .05;
    for (var i = 0; i < 78; i++) {
      let hit = map(eye + ray * t);
      if (hit.x < max(.0009, .00045 * t)) { return vec2f(t, hit.y); }
      t += hit.x;
      if (t > 42.) { break; }
    }
    return vec2f(42., -1.);
  }

  fn face(p: vec3f, d: f32) -> vec3f {
    let k = vec2f(1., -1.) * max(.002, .00063 * d);
    return normalize(k.xyy * map(p + k.xyy).x + k.yyx * map(p + k.yyx).x
      + k.yxy * map(p + k.yxy).x + k.xxx * map(p + k.xxx).x);
  }

  fn noise(p: vec2f) -> f32 {
    let q = floor(p);
    let uv = smoothstep(vec2f(0.), vec2f(1.), fract(p));
    return mix(mix(hash(q), hash(q + vec2f(1, 0)), uv.x),
      mix(hash(q + vec2f(0, 1)), hash(q + 1.), uv.x), uv.y);
  }

  fn grit(p: vec2f) -> f32 {
    return .51 * noise(p) + .26 * noise(p * 2.7) + .15 * noise(p * 7.1) + .08 * noise(p * 15.);
  }

  fn motes(p: vec2f, seconds: f32) -> f32 {
    let cell = floor(p);
    let centre = vec2f(hash(cell), hash(cell - 13.));
    let radius = length(fract(p) - .18 - centre * .64);
    return (1. - smoothstep(.003, .042, radius)) * smoothstep(.57, 1., centre.x)
      * (.53 + .47 * sin(centre.y * 31. + seconds));
  }
`
