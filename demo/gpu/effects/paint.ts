export const paint = /* wgsl */ `
  struct Surface {
    @builtin(position) clip: vec4f,
    @location(0) local: vec4f,
    @location(1) normal: vec3f,
    @location(2) world: vec4f,
  }

  fn rgb(code: f32) -> vec3f {
    let n = u32(round(code));
    return vec3f(vec3u(n >> 16u, (n >> 8u) & 255u, n & 255u)) / 255.;
  }

  fn turn(a: f32) -> mat2x2f {
    return mat2x2f(cos(a),sin(a),-sin(a),cos(a));
  }

  fn yaw(p: vec3f, a: f32) -> vec3f {
    let q = turn(a)*p.xz;
    return vec3f(q.x,p.y,q.y);
  }

  fn tilt(p: vec3f, a: f32) -> vec3f {
    return vec3f(p.x,turn(a)*p.yz);
  }

  fn roll(p: vec3f, a: f32) -> vec3f {
    return vec3f(turn(a)*p.xy,p.z);
  }

  fn clip(point: vec2f, z: f32) -> vec4f {
    return vec4f(point*vec2f(2.*u.size.y/u.size.x,2.),.5-.038*z,1.);
  }

  fn edge(n: vec3f) -> f32 {
    return pow(1.-min(abs(n.z),1.),3.);
  }
`
