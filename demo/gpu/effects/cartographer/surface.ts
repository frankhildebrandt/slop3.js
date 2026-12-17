export const surface = /* wgsl */ `
  @vertex fn mesh(@builtin(vertex_index) i: u32) -> Surface {
    let v = corner(2u*i);
    let f = corner(2u*i+1u);
    let a = motion.data[0];
    let angle = a.z-1.570796;
    let sway = .049*sin(1.71*u.time);
    let pitch = .782+.119*u.look.y;
    let trim = select(0.,1.21*cos(a.z),f.w!=0.);
    let mast = vec3f(f.w,0.,0.);
    let q = roll(tilt(yaw(yaw(v.xyz-mast,trim)+mast,angle),pitch),sway);
    let n = roll(tilt(yaw(f.xyz,angle+trim),pitch),sway);
    let size = min(.189,.237*u.size.x/u.size.y);
    return Surface(clip(q.xy*size+a.xy,q.z),v,n,vec4f(q,0.));
  }

  @fragment fn fragment(v: Surface) -> @location(0) vec4f {
    var c = enamel(v,normalize(vec3f(-.61,.71,.912)));
    if(v.local.w==f32(0xac5e36)) { c *= .869+.131*step(.14,fract(v.local.z*14.)); }
    if(v.local.w==f32(0xffedb5) || v.local.w==f32(0xf03722)) {
      let linen = .05*sin(89.*v.local.x);
      let light = abs(dot(normalize(v.normal),normalize(vec3f(-.41,.7,.33))));
      c = rgb(v.local.w)*(.728+.472*light+linen)+.071*edge(normalize(v.normal));
    }
    return pigment(c);
  }
`
