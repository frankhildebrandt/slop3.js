export const lake = /* wgsl */ `
  const jade = vec3f(.349,.956,.843);
  const fire = vec3f(1.36,.482,.092);
  const night = vec3f(.018,.068,.116);

  fn ink(d: f32) -> f32 {
    let aa = 1. / u.size.y;
    return 1.-smoothstep(-aa,aa,d);
  }

  fn bar(p: vec2f, a: vec2f, b: vec2f, r: f32) -> f32 {
    let d = b-a;
    return length(p-a-d*saturate(dot(p-a,d)/dot(d,d)))-r;
  }

  fn glow(p: vec2f, size: f32) -> vec3f {
    let q = p/size;
    let vignette = exp(-.65*length(q));
    let rim = max(abs(q.x)-.73,abs(q.y)-.88);
    let light = 1.-smoothstep(-.21,.16,rim);
    let paper = vec3f(1.2,.45,.052) + vec3f(.0,.38,.15)*(1.-abs(q.y));
    return fire * vignette * .87 + paper * light;
  }

  fn moonlight(q: vec2f, m: vec2f) -> vec3f {
    let r = length(q-m);
    let size = (.123 + .083*u.knobs.y)*min(1.,1.41*u.size.x/u.size.y);
    let depth = skyCloud(vec2f(3.43*q.x+.042*u.time,10.*q.y),.0);
    var sky = mix(vec3f(.142,.708,.66),night,smoothstep(-.04,.53,q.y));
    sky += jade * (.22*depth + .66*exp(-5.2*r));
    let veins = skyNoise(27.*(q-m));
    sky = mix(sky,vec3f(.824,1.03,.934)+.134*veins, ink(r-size));
    sky += .126*ink(abs(r-size-.014)-.00053);
    sky *= 1.-.184*smoothstep(.56,.71,depth);
    let dotGrid = q*vec2f(67.,61.);
    let stars = smoothstep(.84,.99,hash(floor(dotGrid)));
    sky += .49*stars*(1.-smoothstep(.0,.083,length(fract(dotGrid)-.5)));
    for (var i=0; i<4; i++) {
      let k = f32(i);
      let x = q.x+.02*k*u.travel+u.look.x*.035+.022*k;
      let ridge = skyNoise(vec2f(x*5.5,7.+k*3.67));
      let cliffs = .003 + .193*pow(ridge,1.5) + .185*smoothstep(.29,.79,abs(x));
      let stone = cliffs - .067*k + .033*skyNoise(vec2f(x*22.,k)) + .009*skyNoise(vec2f(x*204.,k));
      let mist = smoothstep(.0,.17,stone-q.y);
      let edge = 1.-smoothstep(.0,.035,stone-q.y);
      let moss = .8+.3*skyNoise(vec2f(x*116.,q.y*2.78));
      let haze = (.52-.139*k) + .31*mist + .071*edge*moss;
      sky = mix(sky,night*.82+vec3f(.103,.69,.651)*haze,ink(q.y-stone));
    }
    for (var i=0; i<6; i++) {
      let k = f32(i);
      let b = vec2f(.19+.063*k-.061*sin(u.time*.61),.223+.024*k+.04*sin(2.6*k));
      let v = q - b;
      let wing = vec2f(.017+.009*hash(b),.013*sin(4.3*u.time+2.17*k));
      let d = abs(v.x)/wing.x;
      let line = v.y - d*wing.y - .0056*sin(d*3.14);
      sky = mix(sky,night,ink(max(abs(line)-.0018*(1.-d*.78),abs(v.x)-wing.x)));
    }
    return sky;
  }

  fn flotilla(p: vec2f, t: f32) -> vec3f {
    var c = vec3f(0.);
    for (var i=0; i<4; i++) {
      let k = f32(i);
      let across = mix(11.,2.,k/3.);
      let row = p.x*across + t*.026*(1.+k) + k*7.73;
      let cell = floor(row);
      let seed = hash(vec2f(cell+34.793,k+7.412));
      let y = -.092-.028*k*k-.041*seed + .003*sin(t+seed*94.);
      let x = (fract(row)-.21-.58*hash(vec2f(23.67+k,cell-5.12)))/across;
      let s = .0042 + .0022*k*k + .0024*seed;
      let on = smoothstep(.07,.27,u.knobs.w-.62*seed);
      let lamp = glow(vec2f(x,p.y-y),s);
      let smear = exp(-abs(x)*.79/s-abs(p.y-y)*.22/s)*(.48+.39*sin(p.y*371.+t));
      let fade = smoothstep(.02,.09,abs(p.x)-.085*k);
      c += on*fade*(lamp + fire*smear*step(p.y,y));
    }
    return c;
  }
`
