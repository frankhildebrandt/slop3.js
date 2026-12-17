/** Project the lure and its halo through the same animated rig. */
export const aim = /* wgsl */ `
  fn fishScale() -> f32 { return min(.229,.178*u.size.x/u.size.y); }
  fn origin() -> vec2f { return vec2f(.448,.074); }
  fn swim(p: vec3f) -> vec3f {
    let a = .261+.216*u.look.x;
    let b = .671*motion.data[0].x;
    let x = cos(a)*p.x-sin(a)*p.z;
    return vec3f(cos(b)*x-sin(b)*p.y,sin(b)*x+cos(b)*p.y,sin(a)*p.x+cos(a)*p.z);
  }
  fn lure() -> vec3f {
    return swim(vec3f(1.173,.871,0.))+motion.data[1].xyz;
  }
`
