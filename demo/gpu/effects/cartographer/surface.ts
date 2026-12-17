export const surface = /* wgsl */ `
  @vertex fn mesh(@builtin(vertex_index) i: u32) -> Surface {
    let v = corner(2u*i); let f = corner(2u*i+1u);
    let a = motion.data[0];
    let angle = .297*cos(a.z)+u.look.x*.25;
    let sway = .062*sin(1.71*u.time);
    let q = roll(tilt(yaw(v.xyz,angle),.234),sway);
    let n = roll(tilt(yaw(f.xyz,angle),.234),sway);
    return Surface(clip(q.xy*.128 + a.xy,q.z),v,n,vec4f(q,0.));
  }
  @fragment fn fragment(v: Surface) -> @location(0) vec4f {
    return finish(enamel(v,normalize(vec3f(-.61,.71,.912))),v.clip.xy);
  }
`
