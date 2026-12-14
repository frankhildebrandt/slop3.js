export const islands = /* wgsl */ `
  fn island(c: vec3f, p: vec2f, haze: f32) -> vec3f {
    if (max(abs(p.x),abs(p.y))>1.33){return c;}
    let chips = skyNoise(vec2f(22.*p.x,p.y*3.));
    let rock = .99-.82*abs(p.x)+.162*(chips-.5);
    let edge = skyNoise(vec2f(p.x*5.3,0.));
    let top = .013+.13*(edge-.37);
    let plateau = max(max(abs(p.x)-.917,p.y-top),-rock-p.y);
    let grass = vec3f(.041,.332,.309) + .319*chips;
    var stone = mix(vec3f(.071,.092,.212),vec3f(.47,.235,.206),smoothstep(-.36,.27,p.x-.45+chips));
    stone *= .68+.56*chips;
    stone = mix(stone,grass,smoothstep(-.142,-.088,p.y-top));
    let rockColor = mix(stone,c,haze+max(-p.y*.44,0.));
    var result = mix(c,rockColor,1.-smoothstep(-.021,.012,plateau));
    let x = p.x*13.;
    let loc = floor(x);
    let h = .11+.314*hash(vec2f(loc,9.));
    let fir = abs(fract(x)-.5)-.596*(1.-p.y/h);
    if (abs(p.x)<.788 && p.y>top-.027 && fir<0.) {
      result = mix(vec3f(.025,.162,.2),c,haze);
    }
    let fall = abs(abs(p.x+.026*sin(p.y*2.))-.568);
    let river = (1.-smoothstep(.017,.043,fall))*smoothstep(-1.23,-.51,p.y)*step(p.y,top);
    return mix(result,vec3f(.85,1.,.93)+.137*sin(p.y*140.+u.time*17.),river*(.81-haze));
  }

  @fragment fn fragment(@builtin(position) frag: vec4f) -> @location(0) vec4f {
    let p = screen(frag.xy);
    let drift = u.look.x*.055+u.time*.011+(u.travel-.5)*.18;
    let x = p.x+.34*drift;
    let fit = min(1.,.64*u.size.x/u.size.y);
    let sun = vec2f(.373*fit,.247);
    let distance = length(p-sun);
    let glow = vec3f(.938,.54,.187)*exp(-3.56*distance);
    var c = mix(vec3f(1.22,.795,.56),vec3f(.087,.301,.574),smoothstep(-.2,.57,p.y));
    c += .83*glow;
    c = mix(c,vec3f(1.34,1.22,.921),1.-smoothstep(.132,.136,distance));
    c += .087*(1.-smoothstep(.001,.003,abs(distance-.159)));
    let sky = skyCloud(vec2f(x*1.54,p.y*8.6),2.);
    c = mix(c,vec3f(1.12,.798,.665)+glow,smoothstep(.462,.794,sky)*(.19+.61*u.knobs.w));
    c = island(c,(p+vec2f((.613+.064*sin(.33*u.time))*fit,.32*fit-.31))/(.142*fit),.56);
    c = island(c,(p-vec2f((.739-.045*sin(.35*u.time))*fit,.116))/(.091*fit),.61);
    for (var i=0;i<3;i++){
      let k = f32(i);
      let f = skyCloud(vec2f((x+drift*.33*k)*3.1-14.*k,p.y*6.3+k*.2),1.);
      let edge = -.075-.132*k+.246*(f-.5)+.1*abs(p.x);
      let light = smoothstep(edge-.158,edge,p.y);
      let purple = vec3f(.193,.217,.426)+.32*f;
      let white = vec3f(1.213,.884,.663)+.34*glow;
      let bank = mix(purple,white,light*.86);
      c = mix(c,bank,smoothstep(0.,.046,edge-p.y)*(.28+.67*u.knobs.w));
      if (i==0) {
        c = island(c,(p-vec2f((.581+.061*sin(.62*u.time))*fit,-.142))/(.218*fit),.07);
        c = island(c,(p+vec2f((.805-.092*sin(.52*u.time))*fit,.192))/(.266*fit),.116);
      }
    }
    return finish(c,frag.xy);
  }
`
