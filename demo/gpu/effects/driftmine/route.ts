export const route = /* wgsl */ `
  fn course(z: f32) -> f32 {
    let drive = u.past.x*.19;
    return .464*z+.72*(cos(.337*z+drive)-cos(drive));
  }

  fn perspective(p: vec3f) -> vec4f {
    let scale = min(1.,1.17*u.size.x/u.size.y);
    let f = scale*1.08/(5.89-p.z);
    let point = (p.xy-vec2f(.0,.563))*f+vec2f(u.look.x*.077,.142+u.look.y*.073);
    return vec4f(point*vec2f(2.*u.size.y/u.size.x,2.),.452-.0355*p.z,1.);
  }
`
