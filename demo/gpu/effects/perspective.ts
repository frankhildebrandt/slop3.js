/** Camera looks along -Z. WebGPU clip depth is zero at 0.1 m and one at 100 m. */
export const perspective = /* wgsl */ `
  fn basis(eye: vec3f, aim: vec3f) -> mat4x4f {
    let back = normalize(eye - aim);
    let right = normalize(cross(vec3f(0., 1., 0.), back));
    let up = cross(back, right);
    return mat4x4f(vec4f(right, 0.), vec4f(up, 0.), vec4f(back, 0.), vec4f(eye, 1.));
  }

  fn worldToView(c: mat4x4f) -> mat4x4f {
    let R = transpose(mat3x3f(c[0].xyz, c[1].xyz, c[2].xyz));
    return mat4x4f(vec4f(R[0], 0.), vec4f(R[1], 0.), vec4f(R[2], 0.), vec4f(-(R * c[3].xyz), 1.));
  }

  fn gate() -> vec2f {
    let aspect = u.size.x / u.size.y;
    return vec2f(aspect, 1.) * clamp(.57 / aspect, .515, .8);
  }

  const A = -100. / 99.9;
  const B = -.1 * 100. / 99.9;

  fn projection() -> mat4x4f {
    let f = 1. / gate();
    return mat4x4f(vec4f(f.x, 0., 0., 0.), vec4f(0., f.y, 0., 0.),
      vec4f(0., 0., A, -1.), vec4f(0., 0., B, 0.));
  }

  fn unproject() -> mat4x4f {
    let g = gate();
    return mat4x4f(vec4f(g.x, 0., 0., 0.), vec4f(0., g.y, 0., 0.),
      vec4f(0., 0., 0., 1. / B), vec4f(0., 0., -1., A / B));
  }

  fn viewRay(uv: vec2f) -> vec3f {
    return vec3f((uv * vec2f(2., -2.) + vec2f(-1., 1.)) * gate(), -1.);
  }

  fn depthOf(distanceZ: f32) -> f32 { return saturate(B / max(.1, distanceZ) - A); }

  fn viewPoint(uv: vec2f, depth: f32) -> vec3f {
    return viewRay(uv) * (B / (depth + A));
  }

  struct Surface { @location(0) color: vec4f, @builtin(frag_depth) depth: f32 }

  fn corner(index: u32) -> vec2f {
    let corners = array<vec2f, 6>(vec2f(-1., -1.), vec2f(1., -1.), vec2f(-1., 1.),
      vec2f(-1., 1.), vec2f(1., -1.), vec2f(1., 1.));
    return corners[index % 6u];
  }
`
