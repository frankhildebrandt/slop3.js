export const surface = /* wgsl */ `
  @vertex fn mesh(@builtin(vertex_index) i: u32) -> Surface {
    let v = corner(2u*i); let f = corner(2u*i+1u);
    var p = v.xyz;
    if(f.w>.5){p+=motion.data[i32(f.w)+1].xyz;}
    let a = .491+u.look.x*.428;
    let q = tilt(yaw(p,a),.082);
    let size = .235*min(1.,1.169*u.size.x/u.size.y);
    return Surface(clip((q.xy-vec2f(.052,.0))*size,q.z),v,tilt(yaw(f.xyz,a),.082),vec4f(q,f.w));
  }

  @fragment fn fragment(v: Surface) -> @location(0) vec4f {
    let sky = motion.data[0];
    var c = enamel(v,normalize(vec3f(.673,.74,.207)));
    c *= .828+.278*sky.z;
    if(v.world.w>.5){
      c += vec3f(.514,.571,.625)*sky.x*saturate(v.normal.y);
      let y = v.world.y+.02*cos(21.*v.world.x+u.time*3.);
      let wave = .076*cos(u.time*2.71+v.world.z*3.);
      if(y + wave < -1.244){ discard; }
      c = mix(vec3f(.063,.22,.316),c,smoothstep(-1.27,-1.06,y+wave));
      c += vec3f(.361,.775,.961)*exp(-abs(y+wave+1.15)*23.);
    }
    if(v.local.w==f32(0xffe46a)){c=vec3f(1.261,.986,.557);}
    return finish(c,v.clip.xy);
  }
`
