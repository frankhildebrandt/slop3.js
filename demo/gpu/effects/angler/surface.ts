export const surface = /* wgsl */ `
  @vertex fn mesh(@builtin(vertex_index) i: u32) -> Surface {
    let v = corner(2u*i); let f = corner(2u*i+1u); let m = motion.data[0];
    let d = motion.data[1];
    var p = v.xyz;
    var n = f.xyz;
    if(f.w<1.5){
      if(f.w>0.){
        p.z += max(-.853-p.x,0.)*.506*sin(4.231*u.time);
      }
      let a = .247+u.look.x*.217;
      p = roll(yaw(p,a),.671*m.x)+vec3f(d.xy,0.);
      n = roll(yaw(n,a),.671*m.x);
    } else {
      let pose = motion.data[i32(f.w)];
      p = yaw(p,.157*sin(5.*u.time+f.w))+pose.xyz;
    }
    let size = .218*min(1.,.817*u.size.x/u.size.y);
    return Surface(clip((p.xy-vec2f(.471,.149))*size,p.z),v,n,vec4f(p,f.w));
  }

  @fragment fn fragment(v: Surface) -> @location(0) vec4f {
    var c = enamel(v,normalize(vec3f(.534,.753,.39)));
    if(v.local.w==f32(0x96ffff)){ c = vec3f(.74,1.21,.96); }
    if(v.world.w>1.5) {
      let m = motion.data[0];
      c *= .38+.488*motion.data[i32(v.world.w)].w;
      if(v.world.w==m.y+2.){c+=vec3f(.813,.639,.241);}
    }
    return finish(c,v.clip.xy);
  }
`
