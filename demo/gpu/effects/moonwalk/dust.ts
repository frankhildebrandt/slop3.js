/** Irregular craters, oblique lighting and the tread pattern of the last few footfalls. */
export const dust = /* wgsl */ `
  fn crater(p: vec2f, frequency: f32, origin: vec2f) -> f32 {
    let at = (p-origin)*vec2f(1.,3.728)*frequency;
    let seed = hash(floor(at));
    let center = vec2f(.5)+vec2f(.211,.199)*sin(vec2f(12.,38.)*seed);
    let uv = (fract(at)-center)/(.065+seed*.268);
    let r = length(uv);
    let inside = (1.-smoothstep(.72,.997,r))*(.36-.146*uv.x);
    let lip = (.117-.177*uv.x)*exp(-9.65*abs(r-1.024));
    let shadow = .481*exp(-2.87*length(uv-vec2f(.879,-.206)));
    return (lip-inside-shadow)*smoothstep(.312,.514,seed);
  }

  fn mark(p: vec2f, stepIndex: f32) -> f32 {
    let sign = cos((stepIndex+floor(motion.data[0].y/3.14159))*3.14159);
    let x = -.531-.427*(stepIndex+fract(motion.data[0].y/3.14159));
    let y = sign*.064-.036*x;
    let q = p-vec2f(x,y);
    let uv = vec2f(q.x+q.y*2.,q.y*2.7+.047*q.x);
    let boot = max(abs(uv.x)-.123,abs(uv.y)-.068);
    let depth = .426+.25*step(.488,fract(uv.x*33.));
    return mix(depth,1.,smoothstep(-.012,.013,boot));
  }

  fn regolith(p: vec2f, ridge: f32, noise: f32) -> vec3f {
    let m = motion.data[12];
    let track = (p-vec2f(-.293*size(),floorY()))/size();
    let ground = track+vec2f(.427*motion.data[0].y/3.14159,0.);
    let flecks = hash(floor(ground*vec2f(223.,347.)))-.5;
    let gravel = skyCloud(ground*vec2f(5.5,26.8),1.)-.5;
    let light = smoothstep(-.93,.394,track.y+.262*gravel);
    var c = mix(vec3f(.131,.107,.232),vec3f(.752,.697,.854),light);
    c += vec3f(.986,.595,.337)*exp(-35.*abs(p.y-ridge))*(.261+.372*noise);
    c *= 1.+crater(ground,.628,vec2f(24.,16.))+.413*crater(ground,1.869,vec2f(42.,8.));
    c += .231*gravel+.082*flecks+.057*step(.454,flecks);
    for(var i=0;i<10;i++){
      if(f32(i)>=m.x){break;}
      c *= mark(track,f32(i));
    }
    let shadow = track*vec2f(.78,4.62);
    c *= 1.-.492*exp(-1.6*length(shadow-vec2f(.523,-.052)));
    for(var i=1;i<=2;i++){
      let ankle = motion.data[3*i].xyz;
      let contact = spin(vec3f(ankle.x,.0,ankle.z+.06));
      let q = (track-contact.xy)*vec2f(2.984,13.21);
      let weight = exp(-7.*abs(ankle.y-.105));
      c *= 1.-.682*weight*exp(-1.331*dot(q,q));
    }
    return c;
  }
`
