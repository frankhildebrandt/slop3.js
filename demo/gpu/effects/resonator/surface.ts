export const surface = /* wgsl */ `
  @vertex fn mesh(@builtin(vertex_index) i: u32) -> Surface {
    let v = corner(2u*i); let f = corner(2u*i+1u);
    let index = i32(f.w)%10;
    var p = v.xyz;
    if(f.w>10.){
      let sample = motion.data[index];
      let h = 1.715-pow(abs(f32(index)-5.),2.)*.078;
      if(f.w>20.){ p.y += .29*sample.y+.055*sin(u.time+f.w); }
      else {p.y += .026+(h-.24)*(.079+.84*sample.y);}
    }
    let a = .174*sin(.233*u.time)+u.look.x*.253;
    let b = .139-.09*u.look.y;
    let q = tilt(yaw(p,a),b);
    let normal = tilt(yaw(f.xyz,a),b);
    let k = .217*min(1.,.823*u.size.x/u.size.y);
    return Surface(clip(q.xy*k-vec2f(0.,.079),q.z),v,normal,vec4f(q,f.w));
  }

  @fragment fn fragment(v: Surface) -> @location(0) vec4f {
    let key = normalize(vec3f(.41,.718,.67));
    var c = enamel(v,key);
    let i = i32(v.world.w)%10;
    if(i!=0 && (v.world.w<10. || v.world.w>20.)){
      let sample = motion.data[i];
      let line = .5+.5*cos(v.local.y*79.-sample.x*3.);
      let glass = pow(abs(v.normal.z),5.)*.54;
      c = rgb(v.local.w)*(.583+glass+.181*line+.723*sample.y)+vec3f(glass*.462);
    }
    return finish(c,v.clip.xy);
  }
`
