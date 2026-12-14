export const mushroom = /* wgsl */ `
  fn cover(d: f32, width: f32) -> f32 { return 1.-smoothstep(-width,width,d); }

  fn mushroom(base: vec3f, p: vec2f, root: vec2f, radius: f32, lean: f32, tint: vec3f) -> vec3f {
    let q = (p-root)/radius;
    if (abs(q.x)>1.89 || q.y<-.12 || q.y>3.12) { return base; }
    let aa = .93/(radius*u.size.y);
    let h = 1.61;
    let a = q.y/h;
    let offset = lean*a*(1.7-.7*a)+.09*sin(a*3.14);
    let stem = q.x-offset;
    let w = .074+.078*pow(abs(a-.53)*2.,2.)+.07*exp(-q.y*6.);
    let v = stem/w;
    let ribs = skyNoise(vec2f(12.*v,q.y*3.));
    let under = 1.-smoothstep(.05,1.63,h-q.y);
    let rim = smoothstep(.47,1.,abs(v));
    let body = vec3f(.244,.118,.301)+vec3f(.17,.27,.33)*rim+vec3f(.0,.16,.22)*v;
    var c = mix(base,body*(.5+.52*ribs)+under*(.72+.18*ribs)*tint,cover(abs(stem)-w,aa)*step(q.y,h));
    let x = q.x-lean;
    let y = q.y-h-.142*lean*x+.036*sin(5.*x+.38*u.time);
    let r2 = x*x;
    let arch = sqrt(max(.0,1.-r2));
    let gill = length(vec2f(x,y*3.84));
    let d = length(vec2f(x,y/.746))-.993+.025*sin(5.3*x)+.014*sin(12.*x+.4);
    let glow = .28+u.knobs.w*.78+.046*sin(1.72*u.time+lean*8.);
    c += tint*.64*glow*exp(-2.68*abs(gill-1.));
    let shine = clamp(y*1.67,-.22,1.);
    let light = .63+.43*shine-.41*x+.071*sin(43.*x+8.*y);
    let tone = mix(tint*.41,tint*1.1+vec3f(.29,.219,.151),saturate(light*.92));
    let shade = skyCloud(vec2f(6.*x,9.*y),0.);
    let fuzz = .18*exp(-8.*abs(d))+.25*(shade-.5);
    let ribsTop = pow(abs(sin(atan2(x,y+.38)*27.)),10.);
    var cap = tone*(.72+fuzz)+.18*ribsTop*tint;
    let spots = vec2f(x*6.,y*4.9+1.8*r2);
    let seed = hash(floor(spots)+3.35);
    let center = .29+.42*vec2f(seed,hash(floor(spots)+37.31));
    let speckle = length((fract(spots)-center)*vec2f(.94,1.14));
    let dots = cover(speckle-.061-.2*seed,.054)*smoothstep(.01,.36,y);
    cap = mix(cap,vec3f(1.,.887,.717),dots*.92);
    cap += tint*.29*exp(-6.7*speckle);
    cap += vec3f(.68,.56,.527)*exp(-28.*abs(d))*smoothstep(.36,.45,y);
    c = mix(c,cap,cover(max(d,-y),aa));
    let angle = atan2(y*3.84,x);
    let groove = 39.*angle+1.3*gill+.18*u.time;
    let spokes = .5+.5*sin(groove)*smoothstep(.08,.61,gill);
    let veil = vec3f(1.,.764,.45)*(.15+.42*spokes*spokes)+tint*(.49+.41*spokes);
    let underside = veil*(.53+.48*glow)*(.6+.4*arch)+vec3f(.96,.51,.23)*exp(-3.7*gill);
    c = mix(c,underside,cover(gill-1.,aa*1.9));
    c += glow*(1.21*tint+.31)*exp(-24.*abs(gill-1.));
    return mix(base,c,smoothstep(.0,.23,q.y));
  }
`
