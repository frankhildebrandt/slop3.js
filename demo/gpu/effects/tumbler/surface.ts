export const surface = /* wgsl */ `
  @vertex fn mesh(@builtin(vertex_index) i: u32) -> Surface {
    let v = corner(2u*i); let f = corner(2u*i+1u); let m = motion.data[0];
    let a = motion.data[1];
    let charge = m.x*(1.+.374*m.y);
    var p = v.xyz;
    var t = .0;
    if(f.w>0. && f.w<2.5) { t = select(.972,-1.47,f.w>1.5)*(charge*3.75+.124*u.time); }
    if(f.w==3.){t = .406*u.time; p.z+=.094*sin(u.time*2.)+.211*a.x;}
    if(f.w>3.5){
      let idx = f.w-4.;
      t = idx*.785398+charge*.786;
      p.y += .521*charge+.24*a.x+.098*step(idx+.49,m.z);
      p.z += .187;
    }
    let x = -.16+u.look.x*.426+sin(u.time*.321)*.098;
    let y = .164-.267*u.look.y;
    let q = tilt(yaw(roll(p,t),x),y);
    let n = tilt(yaw(roll(f.xyz,t),x),y);
    let size = .202*min(1.,1.096*u.size.x/u.size.y);
    return Surface(clip(q.xy*size,q.z),v,n,vec4f(q,f.w));
  }

  @fragment fn fragment(v: Surface) -> @location(0) vec4f {
    let m = motion.data[0];
    var c = enamel(v,normalize(vec3f(.469,.646,.677)));
    if(v.local.w==f32(0x11dbc2)){
      let lit = v.world.w<3.5 || v.world.w<3.6+m.z;
      c = select(vec3f(.113,.276,.218),vec3f(.184,1.14,.977),lit);
    }
    if(v.world.w==3.){ c+=vec3f(.149,.663,.749)*pow(saturate(v.normal.z),6.); }
    return finish(c,v.clip.xy);
  }
`
