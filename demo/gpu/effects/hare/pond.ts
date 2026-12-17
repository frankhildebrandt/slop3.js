/** Use one orthographic camera for the rig, the bases of the stones and the ripples. */
export const pond = /* wgsl */ `
  const waterLine = -.372;

  fn viewScale() -> f32 { return min(.265,.302*u.size.x/u.size.y); }
  fn azimuth() -> f32 { return .121+.146*u.look.x; }
  fn elevation() -> f32 { return .239-.084*u.look.y; }
  fn focus() -> vec2f {
    let a = motion.data[0];
    let track = 1.-smoothstep(.72,1.63,u.size.x/u.size.y);
    return vec2f(a.x*mix(.126,.903,track),.562+.41*max(0.,a.y-.41));
  }
  fn orbit(p: vec3f) -> vec3f {
    let a = azimuth();
    let x = cos(a)*p.x-sin(a)*p.z;
    let z = sin(a)*p.x+cos(a)*p.z;
    let e = elevation();
    return vec3f(x,cos(e)*p.y-sin(e)*z,sin(e)*p.y+cos(e)*z);
  }
  fn project(p: vec3f) -> vec2f {
    return (orbit(p).xy-focus())*viewScale();
  }
`
