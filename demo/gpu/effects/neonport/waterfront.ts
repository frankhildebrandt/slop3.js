export const waterfront = /* wgsl */ `
  fn sunset(p: vec2f) -> vec3f {
    let sun = p-vec2f(.048,.353);
    let r = length(sun);
    let cloud = skyCloud(p*vec2f(2.6,16.)+vec2f(.016*u.time,0.),0.);
    var c = mix(vec3f(.047,.016,.167),vec3f(.978,.154,.369),1.-smoothstep(.15,.64,p.y));
    c += vec3f(.24,.033,.057)*cloud+.59*amber*exp(-4.98*r);
    let star = p*92.;
    c += .68*step(.972,hash(floor(star)))*exp(-13.*length(fract(star)-.5));
    let disc = mix(vec3f(1.4,.151,.18),vec3f(1.07,.96,.541),smoothstep(-.128,.168,sun.y));
    c = mix(c,disc,edge(r-.174)*smoothstep(-.07,.1,fract(sun.y*54.)+.14+3.1*sun.y));
    c += .33*amber*exp(-37.*abs(r-.174));
    let mist = skyNoise(vec2f(p.x*5.-.107*u.time,p.y*94.));
    c = mix(c,pink+.39*amber,.29*smoothstep(.63,.92,mist)*cloud);
    let ridge = .228+.11*skyCloud(vec2f(p.x*4.9,17.51),1.);
    return mix(c,vec3f(.342,.084,.348),.82*edge(p.y-ridge));
  }

  fn transit(base: vec3f, p: vec2f, head: f32) -> vec3f {
    let y = p.y-.086+.026*cos(4.79*p.x+1.82);
    let bridge = abs(fract(p.x*6.8)-.5);
    let pillar = abs(bridge-.08)-.035;
    let cyan = vec3f(.031,.822,.964);
    var c = mix(base,vec3f(.011,.015,.091),edge(max(pillar*.17-.002*exp(-50.*abs(y)),y)));
    c = mix(c,vec3f(.05,.042,.147),edge(abs(y)-.008));
    c += cyan*(.96*exp(-420.*abs(y-.007))+.16*exp(-74.*abs(y)));
    c += pink*.92*exp(-480.*abs(y+.008));
    let d = vec2f(p.x-head,y-.024);
    let engine = max(abs(d.x+.122)-.135+max(.0,d.y+.004)*.87,abs(d.y)-.013);
    let stripes = step(.07,fract(d.x*17.));
    c = mix(c,vec3f(.096,.053,.162)+vec3f(.64,.59,.51)*stripes,edge(engine));
    let glass = step(.23,fract(d.x*94.))*edge(abs(d.y-.002)-.005);
    c += vec3f(-.57,-.21,.104)*glass*edge(engine);
    let tail = exp(-13.*abs(d.x+.216)-218.*abs(d.y+.009));
    c += amber*(edge(engine)*exp(-370.*abs(d.y+.01))+1.22*tail);
    c += (amber+.4)*(1.23*exp(-86.*length(d))+.57*exp(-319.*abs(d.y)-17.*abs(d.x)));
    c += pink*exp(-185.*abs(p.y-.011));
    return c;
  }

  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let uv = screen(pixel.xy);
    let zoom = min(1.,1.14*u.size.x/u.size.y);
    let q = uv/zoom+vec2f(.058*u.look.x+.081*(u.travel-.5),.167+.034*u.look.y);
    let water = q.y<0.;
    let t = u.time;
    let tide = skyNoise(vec2f(q.x*13.+t*.6,q.y*172.-t*.53));
    let chop = skyNoise(vec2f(q.x*47.-t*.48,q.y*387.+t*.61));
    let wake = (tide+.6*chop-.8)*(.009+u.knobs.w*.107)*(.22+abs(q.y)*2.8);
    let pan = select(vec2f(0.),vec2f(wake,.6*wake),water);
    let p = vec2f(q.x,abs(q.y)*select(1.,1.14,water))+pan;
    let head = cell*u.knobs.x;
    var c = sunset(p);
    for (var row=2;row>=0;row--) { c = skyline(c,p,row); }
    c = transit(c,p,head);
    if (water) {
      c = c*vec3f(.81,.76,.99)*(.66+.67*chop)*exp(-2.56*abs(q.y));
      c += .56*ice*smoothstep(.71,.96,tide)*exp(-2.*abs(q.y));
      c += .29*pink*smoothstep(.75,.94,chop);
    }
    return finish(c,pixel.xy);
  }
`
