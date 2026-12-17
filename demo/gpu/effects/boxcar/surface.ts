export const surface = /* wgsl */ `
  fn spin(p:vec3f)->vec3f{return tilt(yaw(p,.689+u.look.x*.41),.336-.161*u.look.y);}
  @vertex fn mesh(@builtin(vertex_index) i: u32) -> Surface {
    let v = corner(2u*i); let f = corner(2u*i+1u);
    let pose = motion.data[i32(f.w)];
    let center = motion.data[0];
    let p = spin(yaw(v.xyz,pose.w)+pose.xyz-center.xyz);
    let n = spin(yaw(f.xyz,pose.w));
    let scale = .276*min(1.,.936*u.size.x/u.size.y);
    return Surface(clip(p.xy*scale-vec2f(.0,.132),p.z),v,n,vec4f(p,f.w));
  }

  @fragment fn fragment(v: Surface) -> @location(0) vec4f {
    var c = enamel(v,normalize(vec3f(-.317,.683,.723)));
    if(v.local.w==f32(0xffda73) || v.local.w==f32(0xffa650)){ c = rgb(v.local.w)*1.141; }
    if(v.local.w==f32(0x61ff61)){
      let stop = motion.data[66];
      c = select(vec3f(.292,1.12,.561),vec3f(1.34,.101,.08),stop.x<stop.y);
    }
    return finish(c,v.clip.xy);
  }
`
