export const surface = /* wgsl */ `
  fn spin(p: vec3f) -> vec3f {
    return tilt(yaw(p,.337+.287*u.look.x),.083-.147*u.look.y);
  }
  @vertex fn mesh(@builtin(vertex_index) i: u32) -> Surface {
    let v = corner(2u*i); let f = corner(2u*i+1u); let a = motion.data[0];
    var p = v.xyz;
    var n = f.xyz;
    if(f.w<.5) {
      let angle = select(.056*sin(u.time*1.8),atan(a.z),p.y>-.11);
      p = roll(p,angle)+vec3f(a.xy,0.);
      n = roll(n,angle);
    } else {
      let t = p.x/8.96+.5;
      p.y += .19+1.12*t-35.84*a.w*t*(1.-t);
    }
    let q = spin(p);
    let k = .291*min(1.,.925*u.size.x/u.size.y);
    return Surface(clip((q.xy-vec2f(.79*a.x,a.y-.69))*k,q.z),v,spin(n),vec4f(q,f.w));
  }

  @fragment fn fragment(v: Surface) -> @location(0) vec4f {
    var c = enamel(v,normalize(vec3f(.74,.53,.713)));
    if(v.local.w==f32(0x295a7e)){
      let facet = fract(.74+v.world.x*2.7-v.world.y*1.4);
      c += vec3f(.242,.372,.482)*(.40+.41*step(.74,facet));
    }
    if(v.local.w==f32(0xffbd66)){ c = vec3f(1.25,1.04,.71); }
    return finish(c,v.clip.xy);
  }
`
