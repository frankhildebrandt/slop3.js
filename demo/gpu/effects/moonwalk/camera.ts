/** Anchor the lunar terrain, boot contacts and shadows to one ground plane. */
export const camera = /* wgsl */ `
  fn size() -> f32 { return min(.223,.227*u.size.x/u.size.y); }
  fn floorY() -> f32 { return -.171-.819*size(); }
  fn spin(p:vec3f) -> vec3f {
    let a = -.565+.311*u.look.x;
    let e = .102-.068*u.look.y;
    let z = sin(a)*p.x+cos(a)*p.z;
    return vec3f(cos(a)*p.x-sin(a)*p.z,cos(e)*p.y-sin(e)*z,sin(e)*p.y+cos(e)*z);
  }
  fn frame(p: vec3f) -> vec2f {
    return (p.xy-vec2f(.293,.0))*size()+vec2f(0.,floorY());
  }
`
