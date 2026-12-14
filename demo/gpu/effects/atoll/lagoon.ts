export const lagoon = /* wgsl */ `
  fn sailboat(p: vec2f, water: vec3f) -> vec3f {
    let a = .03*sin(1.67*u.time);
    let q = mat2x2f(cos(a),sin(a),-sin(a),cos(a))*p;
    let night = vec3f(.066,.061,.135);
    let ply = q.y-.025;
    let hem = .169-ply;
    var rgb = water;
    if (ply>.0 && hem>.0 && q.x<-.003 && -q.x<.54*hem+.011*sin(18.6*ply)) {
      let panel = smoothstep(.82,.9,fract(ply*26.+.26*q.x));
      rgb = mix(vec3f(1.,.214,.072),vec3f(1.22,.674,.18),.98+q.x*7.-panel*.34);
    }
    if (ply>.004 && q.x>.001 && q.x<.49*(.151-ply) && q.x>.13*ply) {
      rgb = mix(vec3f(.89,.358,.15),vec3f(1.22,1.08,.715),smoothstep(.0,.034,q.x));
    }
    if ((abs(q.x)<.002 && q.y<.205 && q.y>0.) ||
        (abs(q.x+.017)<.028 && q.y<.024 && q.y>0.)) { rgb=night; }
    if (q.y>0. && q.y<.014+.41*q.x*q.x && abs(q.x)<.072+1.59*q.y) {
      rgb=night+vec3f(.53,.174,.063)*step(.011,q.y);
    }
    if (q.x<0. && q.x>-.046 && abs(q.y-.201+.003*sin(q.x*130.+4.*u.time))<.006+.119*q.x) {
      rgb=vec3f(.93,.106,.074);
    }
    return rgb;
  }

  fn islands(p: vec2f, backdrop: vec3f) -> vec3f {
    var rgb = backdrop;
    for (var i = 0; i<3; i++) {
      let layer = f32(i);
      let x = p.x+u.look.x*.018*layer;
      let mound = smoothstep(.09+.146*layer,.52+.06*layer,abs(x+.09*sin(5.*x+layer)));
      let noise = skyCloud(vec2f(5.1*x,13.72*layer),0.);
      let h = -.068-.032*layer+mound*(.099+.213*noise)+.071*noise;
      let peak = h+.024*skyNoise(vec2f(x*66.,layer))+.008*skyNoise(vec2f(227.*x,layer));
      let tint = mix(vec3f(.856,.332,.329),vec3f(.076,.148,.255),.47*layer);
      let face = skyCloud(vec2f(19.*x+1.67*p.y,4.*p.y+layer),0.);
      let mist = vec3f(.38,.22,.16)*exp(-23.*abs(p.y+.086));
      let cliff = tint*(.75+.44*face)+vec3f(.25,.126,.072)*exp(-21.*abs(peak-p.y))+mist;
      rgb = mix(rgb,cliff,1.-smoothstep(peak,peak+.002,p.y));
    }
    return rgb;
  }

  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = screen(pixel.xy);
    let sun = vec2f(.119+.18*(u.travel-.5),.151-.072*(u.knobs.x-.55))+u.look*.036;
    let d = length(p-sun);
    let horizon = -.086;
    let gap = min(1.,.68*u.size.x/u.size.y)*(.82+.34*u.knobs.y);
    let x = p.x/gap;
    let boat = vec2f((-.131+.31*(u.travel-.5)+.046*sin(u.time*.28))*gap,-.184+.002*sin(u.time*1.67));
    var sky = mix(vec3f(1.21,.452,.31),vec3f(.206,.251,.552),smoothstep(.013,.54,p.y));
    sky += vec3f(.66,.57,.126)*exp(-4.3*d);
    let wisps = skyCloud(vec2f(2.9*p.x-.02*u.time,15.*p.y-1.72*p.x),1.);
    let clouds = wisps+.12*skyNoise(vec2f(p.x*12.,p.y*86.));
    sky = mix(sky,vec3f(1.14,.602,.419)+.157*wisps,smoothstep(.55,.73,clouds));
    sky += vec3f(.54,.29,.1)*exp(-88.*abs(d-.122));
    sky = mix(sky,vec3f(1.3,1.19,.798),1.-smoothstep(.116,.118,d));
    sky = mix(sky,vec3f(1.,.58,.239),.32*smoothstep(.61,.75,clouds)*(1.-smoothstep(.127,.193,p.y)));
    if (p.y>=horizon) {
      sky = islands(p,sky);
      for (var j=0; j<5; j++) {
        let t = f32(j);
        let q = p-vec2f(-.26+.064*t+.016*u.time,.195+.106*sin(.6*t+.3));
        let wing = abs(q.x);
        let dy = q.y-wing*(.54+.22*sin(4.2*u.time+t))+13.*wing*wing;
        if (abs(dy)<.0028-.136*wing) { sky=vec3f(.19,.084,.177); }
      }
    } else {
      let depth = horizon-p.y;
      let wave = skyCloud(vec2f(12.*p.x,72.*log(1.+2.28*depth)-u.time*2.3),1.);
      let breakUp = skyNoise(vec2f(55.*p.x-u.time,479.*p.y));
      let ripple = wave+.33*(breakUp-.47);
      let shine = abs(p.x-sun.x+.48*(ripple-.5));
      let ray = exp(-9.5*shine);
      sky = mix(vec3f(.019,.143,.272),vec3f(.05,.719,.679),.21+wave*.76);
      sky = mix(sky,vec3f(1.035,.378,.221),(.84+wave*.55)*exp(-9.*depth));
      sky = mix(sky,vec3f(1.18,.49,.145),.82*ray);
      sky += vec3f(1.,.83,.391)*(1.5*smoothstep(.79,.95,ray)+.63*smoothstep(.69,.84,ripple));
      sky += vec3f(.84,.68,.36)*exp(-228.*depth);
      let q = p-boat;
      let path = abs(q.x+.117*(ripple-.5));
      if (q.y<0.) {
        sky = mix(sky,vec3f(.404,.11,.165),.67*exp(-11.*abs(q.y))*(1.-smoothstep(.01,.094,path)));
        sky += .67*exp(-715.*abs(q.y+(wave-.5)*.012)-9.*abs(q.x));
      }
      let shore = max(0.,.383-abs(x));
      let coast = -.399+.167*abs(x)-3.9*shore*shore+.041*(skyCloud(vec2f(x*9.,5.1),1.)-.5);
      let edge = p.y-coast;
      if (edge<.09) {
        sky += vec3f(.58,.8,.8)*exp(-146.*abs(edge+.014+.017*(wave-.5)));
        let shade = skyCloud(vec2f(x*17.,p.y*101.),0.);
        let reef = mix(vec3f(.03,.037,.108),vec3f(.078,.161,.201),shade);
        let sand = mix(reef,vec3f(.753,.296,.196),exp(-73.*abs(edge)));
        sky = mix(sky,sand,1.-smoothstep(-.002,.001,edge));
      }
    }
    let inset = max(0.,.44-abs(x));
    let dune = -.402+.159*abs(x)-5.*inset*inset;
    let scrub = skyNoise(vec2f(x*47.,7.))*.038+skyNoise(vec2f(x*182.,1.))*.013;
    if (p.y<dune+scrub) {
      let foliage = skyCloud(vec2f(x*54.+p.y*71.,p.y*164.),0.);
      let thicket = vec3f(.032,.053,.123)+vec3f(.074,.143,.099)*foliage*foliage;
      sky = mix(sky,thicket,smoothstep(0.,.005,dune+scrub-p.y));
    }
    return finish(sailboat(p-boat,sky),pixel.xy);
  }
`
