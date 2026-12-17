export const echo = /* wgsl */ `
  @group(0) @binding(1) var seabed: texture_2d<f32>;

  fn soundings(at: vec2f) -> vec3f {
    let size = f32(textureDimensions(seabed,0).x);
    let xy = clamp((.5+at*.5)*size-.5,vec2f(0.),vec2f(size-1.01));
    let t = fract(xy);
    let i = vec2i(xy);
    let a = textureLoad(seabed,i,0).rgb;
    let b = textureLoad(seabed,i+vec2i(1,0),0).rgb;
    let c = textureLoad(seabed,i+vec2i(0,1),0).rgb;
    let d = textureLoad(seabed,i+vec2i(1,1),0).rgb;
    let f = mix(t,t*t*(3.-2.*t),.39);
    return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);
  }

  fn isoline(v: f32, width: f32) -> f32 {
    return 1.-smoothstep(.013,.037+width/u.size.y,abs(fract(v+.5)-.5));
  }

  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = screen(pixel.xy);
    let q = p/min(1.,1.126*u.size.x/u.size.y)+.025*u.look;
    let loc = u.knobs.xy;
    let d = q-loc;
    let r = length(d);
    let turn = .17+.205*cos(13.*loc.x+.28*u.time);
    let path = vec2f(d.x*cos(turn)+d.y*sin(turn),-d.x*sin(turn)+d.y*cos(turn));
    let jade = vec3f(.061,1.,.794);
    let aqua = vec3f(.057,.582,.916);
    let chart = soundings(q);
    let exact = chart.y;
    let border = chart.z;
    let fine = skyCloud(q*43.,0.)-.5;
    let h = chart.x+exact*fine*.091;
    let flow = skyCloud(q*5.+u.time*.026,0.);
    let volume = vec3f(.014,.052,.138)+vec3f(.093,.244,.289)*h*h+vec3f(.002,.082,.121)*flow;
    let cell = abs(fract(q*8.+.5)-.5);
    let grid = exp(-127.*min(cell.x,cell.y))+.74*exp(-29.*length(cell));
    var c = volume+.14*aqua*grid;
    let stripe = isoline(h*6.,14.);
    c += (aqua+exact*.4*jade)*(.28*stripe + .129*exact*isoline(h*24.,49.));
    c += jade*(exact*.68*h*h*h+.14*stripe*exact);
    let ping = fract(.533*u.time+.19);
    let ripple = abs(ping*.588-r);
    let pulse = (1.-ping)*(.83*exp(-284.*ripple)+.53*exp(-36.*ripple));
    let angle = atan2(d.y,d.x);
    let wedge = fract((angle+u.time*1.24)/6.283185);
    let sonar = exact*exp(-7.*wedge)*(.63+.31*step(wedge,.007));
    c += jade*u.knobs.w*(1.65*pulse+sonar*(.48+.87*stripe));
    let ticks = step(.025,cos(96.*angle));
    c += (aqua+.48*jade)*border*(.11+.98*u.knobs.z)*(.41+.84*ticks);
    let beam = step(.139,path.x)*exp(-4.1*(path.x-.139))*exp(-8.9*abs(path.y)/max(.019,path.x-.066));
    c += vec3f(.788,1.,.621)*beam*(.63+.53*flow);
    let trail = skyNoise(vec2f(path.x*57.+u.time*8.,path.y*201.));
    c += jade*step(path.x,-.159)*exp(6.*(path.x+.158)-37.*abs(path.y))*trail;
    let flock = q*54.+vec2f(u.time*.16,u.time*1.57);
    let spark = exp(-13.*length(fract(flock)-.5))*step(.861,hash(floor(flock)));
    c += vec3f(.692,1.,1.)*spark;
    let lens = abs(r-.446);
    c += aqua*.4*exp(-366.*lens)*step(.68,cos(144.*angle));
    c = submersible(path,c);
    return finish(c,pixel.xy);
  }
`
