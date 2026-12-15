export const clearing = /* wgsl */ `
  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = screen(pixel.xy);
    let scale = .226*min(1.,1.21*u.size.x/u.size.y);
    let q = (p+vec2f(0.,.025))/scale;
    let night = mix(vec3f(.029,.077,.179),vec3f(.097,.451,.527),.59+.41*p.y);
    let x = p.x+u.look.x*.031;
    let mist = skyCloud(vec2f(3.16*x+.028*u.time,4.738*p.y),1.);
    var c = night*(.42+.86*mist)+.4*vec3f(.36,.874,.984)*exp(-4.4*distance(p,vec2f(.216,.338)));
    for (var i=0; i<4; i++) {
      let f = f32(i);
      let cell = x*(13.-2.25*f)+f*8.+(u.travel-.5)*f*.16;
      let seed = hash(vec2f(floor(cell),31.));
      let d = abs(fract(cell)-.5+(seed-.5)*(.55+.18*p.y)+.038*sin(1.34*p.y+seed*7.546));
      let r = .04+.13*seed*seed;
      let trunk = 1.-smoothstep(r,r+.028,d);
      let boughs = max(.0,.66-seed*.41-.86*p.y)*(.65+.35*fract((p.y+seed)*8.));
      let spruce = (1.-smoothstep(boughs,boughs+.053,d))*step(.35,p.y+seed)*.48;
      c = mix(c,vec3f(.019,.046,.12),max(trunk,spruce)*(.16+.21*f));
    }
    let rays = pow(skyNoise(vec2f(21.*p.x-7.*p.y,17.)),5.);
    c += rays*vec3f(.078,.215,.241)*smoothstep(-.3,.51,p.y);
    let moss = skyCloud(vec2f(p.x*9.,p.y*36.),1.);
    let hill = -1.25+.55*p.x*p.x+.16*(moss-.5);
    c = mix(c,vec3f(.025,.123,.143)*(.26+.97*moss),1.-smoothstep(hill-.02,hill+.02,q.y));
    let heat = (.48+.52*u.knobs.w)*(.96+.04*sin(u.time*10.12));
    let lamp = length(vec2f(q.x,q.y+.131));
    c += vec3f(1.,.433,.073)*heat*(exp(-1.62*lamp)*.88+exp(-4.6*lamp)*1.35);
    c += vec3f(1.,.429,.193)*heat*moss*exp(-1.46*length(vec2f(q.x,2.4*(q.y+1.46))));
    let glass = abs(q.x)-.483-.11*cos(3.36*(q.y+.274));
    let band = smoothstep(-.798,-.547,q.y)*(1.-smoothstep(.467,.616,q.y));
    c += band*(vec3f(.44,.76,1.)*exp(-105.*abs(glass))+.24*vec3f(.994,.491,.176)*step(glass,.0));
    c += .427*exp(-124.*abs(glass+.064))*band*smoothstep(-.48,.21,q.y);
    return finish(c,pixel.xy);
  }
`
