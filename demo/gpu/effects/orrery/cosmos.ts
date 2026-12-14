export const cosmos = /* wgsl */ `
  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = screen(pixel.xy);
    let q = p+vec2f(.03*u.look.x+.08*u.knobs.w-.04,.017*u.look.y);
    let sky = skyCloud(vec2f(q.x*2.+.025*u.time,q.y*4.),1.);
    let haze = smoothstep(-.2,.95,.29+sky-1.5*q.y);
    var c = mix(vec3f(.014,.019,.105),vec3f(.082,.445,.599),haze);
    let stars = q*85.;
    let n = hash(floor(stars));
    c += (.4+.6*sin(12.*n+u.time))*step(.928,n)*exp(-17.*length(fract(stars)-.5));
    let light = exp(-4.*length(q-vec2f(.0,.21)));
    c += light*vec3f(1.,.672,.252)*(.8+sky);
    let line = vec3f(.177,.522,.522);
    let r = length(q);
    let az = atan2(q.y,q.x);
    c += line*exp(-600.*abs(r-.438))*(.4+step(.18,cos(108.*az+u.time)));
    c += line*exp(-470.*abs(r-.45));
    for (var i=0; i<4; i++) {
      let j = f32(i);
      let x = q.x*(3.+.9*j)+j*17.34;
      let h = skyCloud(vec2f(x,j),0.)*.33+.04-.111*j+.13*abs(p.x);
      let cliff = h+.094*pow(skyNoise(vec2f(x*2.7,.28)),4.);
      let d = cliff-q.y;
      let mountain = mix(vec3f(.097,.336,.495),vec3f(.009,.021,.086),.18+.27*j);
      c = mix(c,mountain+(.17-.052*j)*light+line*.28*exp(-51.*d),step(0.,d));
    }
    let fog = skyCloud(vec2f(p.x*3.7-u.time*.044,p.y*11.),0.);
    c += vec3f(.091,.471,.65)*smoothstep(.19,.76,fog)*exp(-6.*abs(p.y+.23));
    return finish(c,pixel.xy);
  }
`

export const rings = /* wgsl */ `
  fn orbit(p: vec2f, a: f32, b: f32) -> f32 {
    let v = vec2f(dot(p,vec2f(cos(a),sin(a))),dot(p,vec2f(-sin(a),cos(a)))/b);
    let d = abs(length(v)-2.66);
    let clock = cos(atan2(v.y,v.x)*36.+2.*u.time);
    return .9*exp(-19.*d)+.28*exp(-3.*d)+step(.57,clock)*step(d,.124);
  }
  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = (screen(pixel.xy)-vec2f(0.,.005))/scale();
    let q = p-vec2f(0.,4.24+.33*sin(u.time*1.32));
    let d = length(q);
    let sun = vec3f(1.,.563,.138);
    let t = u.time*.48+.29*sweep();
    let halo = 1.14*exp(-.81*d)+.7*exp(-6.*abs(d-1.15));
    let brass = orbit(q,t,.46)+orbit(q,-.67*t-.42,.72)+orbit(q,.52*t-1.7,.97);
    let axis = exp(-9.*abs(p.x))*(1.-smoothstep(.15,8.,p.y))*step(0.,p.y);
    let body = 1.-smoothstep(.98,1.11,d);
    let corona = .35*exp(-2.6*abs(d-1.52))*pow(.5+.5*sin(atan2(q.y,q.x)*13.+t),3.);
    let flare = exp(-21.*abs(q.y)-.42*d)+.32*exp(-9.*abs(q.x)-.27*d);
    var c = sun*(halo+corona+.91*brass+axis+flare)+body*vec3f(1.,.88,.42);
    let dir = normalize(vec2f(sin(sweep()),-.58*cos(sweep())));
    let along = dot(p,dir);
    let across = abs(dot(p,vec2f(dir.y,-dir.x)));
    c += .43*sun*exp(-3.*across/(1.+.25*abs(along)))*step(0.,along)*(1.-smoothstep(1.,4.,along));
    let dust = p*1.45-vec2f(.1,.51)*u.time;
    let speck = fract(dust)-.27-.45*vec2f(hash(floor(dust)+3.),hash(floor(dust)+42.));
    let bright = hash(floor(dust));
    c += sun*step(.92,bright)*exp(-14.*length(speck));
    return vec4f(c,1.);
  }
`
