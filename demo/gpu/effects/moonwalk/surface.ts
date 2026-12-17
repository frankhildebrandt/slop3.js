export const surface = /* wgsl */ `
  fn spin(p:vec3f)->vec3f {return tilt(yaw(p,-.565+.315*u.look.x),.043-.15*u.look.y);}
  @vertex fn mesh(@builtin(vertex_index) i: u32) -> Surface {
    let v = corner(2u*i); let f = corner(2u*i+1u);
    let pose = motion.data[i32(f.w)];
    let bob = motion.data[0].x;
    var p = v.xyz;
    var n = f.xyz;
    if(f.w==0.){ p.y+=bob; }
    else if(f.w<6.5){
      p = tilt(p,pose.w)+pose.xyz;
      n = tilt(n,pose.w);
    } else {
      p = roll(p,pose.w)+pose.xyz+vec3f(0.,bob,0.);
      n = roll(n,pose.w);
    }
    let q = spin(p);
    let size = .227*min(1.,1.02*u.size.x/u.size.y);
    return Surface(clip((q.xy-vec2f(.28,1.598))*size,q.z),v,spin(n),vec4f(q,f.w));
  }
  @fragment fn fragment(v: Surface) -> @location(0) vec4f {
    var c = enamel(v,normalize(vec3f(-.642,.664,.535)));
    if(v.local.w==f32(0x182043)) {
      c = vec3f(.082,.141,.327)+vec3f(.92,.384,.142)*smoothstep(.121,.152,-v.normal.y);
      c+=edge(v.normal)*.51;
    }
    if(v.local.w==f32(0xff5923)){c+=vec3f(.331,.073,.011);}
    return finish(c,v.clip.xy);
  }
`
