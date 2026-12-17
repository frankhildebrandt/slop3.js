export const surface = /* wgsl */ `
  fn spin(p:vec3f)->vec3f {return tilt(yaw(p,.134+.287*u.look.x),.261-u.look.y*.15);}
  @vertex fn mesh(@builtin(vertex_index) i: u32) -> Surface {
    let v = corner(2u*i); let f = corner(2u*i+1u); let a = motion.data[0]; let b = motion.data[1];
    var p = v.xyz;
    var n = f.xyz;
    if(f.w>3.5) {
      p += motion.data[i32(f.w)-2].xyz;
      p.y = max(p.y,-.499);
    } else {
      let pitch = .241*b.y*cos(3.14159*a.w);
      if(f.w==1.) {p.x-=max(p.y-.771,0.)*.63*b.y;}
      if(f.w==2.) {p.x-=b.y*.144;}
      if(f.w==3.) {p.x+=b.y*.227;}
      p = yaw(roll(p,pitch),.342*b.x+.37)*.87 + a.xyz;
      n = yaw(roll(n,pitch),.342*b.x+.37);
    }
    let q = spin(p);
    let k = .216*min(1.,.832*u.size.x/u.size.y);
    return Surface(clip(q.xy*k-vec2f(.0,.171),q.z),v,spin(n),vec4f(q,f.w));
  }
  @fragment fn fragment(v: Surface) -> @location(0) vec4f {
    var c = enamel(v,normalize(vec3f(-.392,.736,.724)));
    if(v.world.w<3.5){c+=vec3f(.077,.058,.039)*saturate(v.normal.x);}
    return finish(c,v.clip.xy);
  }
`
