export const night = /* wgsl */ `
  fn lights(p: vec2f, seed: f32) -> vec3f {
    let id = floor(p);
    let k = hash(id+seed);
    let flicker = sin(3.*u.time+61.*k);
    let center = vec2f(k-.5,.31*flicker);
    let q = fract(p) - .5 - .56*center;
    let r = length(q);
    let warm = vec3f(1.,.468,.087);
    let cool = vec3f(.178,.64,.819);
    let width = .022+.089*k;
    let spot = 1.-smoothstep(width*.46,width*1.37,r);
    let ring = 1.-smoothstep(.0,.031,abs(r-width));
    return mix(warm,cool,step(.46,k)) * (.13+.49*k) * (1.+.25*flicker) * (spot+.28*ring+.38*exp(-11.*r));
  }

  @fragment fn fragment(@builtin(position) frag: vec4f) -> @location(0) vec4f {
    let p = screen(frag.xy);
    let q = (p-anchor())/scale();
    let aspect = min(1.,u.size.x/u.size.y);
    let r = length(q*vec2f(1.,.726));
    let t = u.time;
    let sky = vec3f(.031,.117,.207);
    var c = mix(vec3f(.012,.023,.071),sky,.9*smoothstep(-.5,.17,p.y));
    let arch = vec2f(fract((p.x+.04*u.look.x)*2.2)-.5,.87*p.y);
    let frame = abs(arch.x)+.16*max(.0,arch.y)*arch.y*11.;
    let screenLight = 1.-smoothstep(.342,.45,frame);
    c += vec3f(.051,.215,.216)*screenLight*smoothstep(-.53,.49,p.y);
    c += lights(vec2f(p.x*4.+.16*u.look.x,p.y*4.-.034*t),1.31);
    c += lights(vec2f(p.x*8.+.37*u.travel,p.y*8.-.078*t),.21)*.82;
    let span = .41*aspect;
    let garland = p.y-.23-.081*cos(5.*p.x+.9);
    c += vec3f(.161,.083,.024)*exp(-90.*abs(garland));
    let beads = length(vec2f((fract((p.x-span)*14.)-.5)/14.,garland));
    c += vec3f(1.49,.57,.12)*exp(-111.*beads);
    let chain = vec2f(q.x,fract((q.y-.365)*23.)-.5);
    let link = abs(length(chain*vec2f(50.,1.))-.412);
    c = mix(c,vec3f(.84,.463,.116),step(.37,q.y)*(1.-smoothstep(.053,.14,link)));
    let aura = exp(-4.1*r*r) * (.75+.08*sin(t*.79));
    c += vec3f(.722,.206,.048)*aura*(.46+.59*u.knobs.w);
    c += vec3f(.81,.12,.019)*exp(-10.*r)*u.knobs.w;
    return finish(c,frag.xy);
  }
`
