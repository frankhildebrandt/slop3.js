export const surface = /* wgsl */ `
  fn spin(p: vec3f) -> vec3f { return tilt(yaw(p,-.167+u.look.x*.35),.17-.23*u.look.y); }

  @vertex fn mesh(@builtin(vertex_index) i: u32) -> Surface {
    let v = corner(2u*i); let f = corner(2u*i+1u); let m = motion.data[0];
    var p = v.xyz;
    if(f.w>0.){
      let idx = i32(f.w)-1;
      let h = motion.data[1+idx/4][idx%4];
      let base = (f32(idx/13)-4.5)*.33;
      let x = (f32(idx%13)-6.)*.33;
      p.x = mix(p.x,x,.046*m.w);
      p.y = base+(p.y-base+.165)*h*(1.-.031*m.w);
      if(h==0.){ p=vec3f(0.); }
    } else if (f.w< -.5) {
      p.y += select(m.x,m.z,f.w< -1.5)*.33;
    }
    let q = spin(p);
    let k = .232*min(1.,.817*u.size.x/u.size.y);
    return Surface(clip(q.xy*k,q.z),v,spin(f.xyz),vec4f(q,f.w));
  }

  @fragment fn fragment(v: Surface) -> @location(0) vec4f {
    var c = enamel(v,normalize(vec3f(-.344,.761,.472)));
    if(v.world.w>0.) {
      let p = v.world.xyz;
      let wave = cos(p.y*18.-u.time*2.3+1.6*sin(p.x*6.+u.time));
      let shine = pow(saturate(wave),7.);
      c = mix(vec3f(.015,.207,.506),vec3f(.074,.924,.887),saturate(.89+.446*p.y));
      c += .53*saturate(v.normal.y)+.154*shine;
      if(v.normal.x< -.5){c+=.23;}
    }
    return finish(c,v.clip.xy);
  }
`
