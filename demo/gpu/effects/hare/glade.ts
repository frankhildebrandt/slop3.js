/** Stagger sunlit clearings and nearer, cooler trunks. Keep the beam source behind the canopy. */
export const glade = /* wgsl */ `
  fn opening() -> vec2f { return vec2f(-min(.326,.263*u.size.x/u.size.y),.343); }

  fn woodland(p: vec2f) -> vec3f {
    let sun = opening();
    let d = length(p-sun);
    let shafts = atan2(p.x-sun.x,.554-p.y);
    let ray = skyNoise(vec2f(11.02*shafts,1.))+.38*skyNoise(vec2f(71.*shafts,8.));
    let moss = skyCloud(p*vec2f(8.,11.),1.);
    let leaves = skyCloud(p*vec2f(29.,53.)+moss+vec2f(.039*u.time,.0),1.);
    var c = mix(vec3f(.094,.386,.371),vec3f(.987,.968,.501),1.25*exp(-2.141*d));
    for (var k=0;k<3;k++){
      let i = f32(k);
      let at = p.x*(9.4-3.54*i)+.123*p.y+.017*sin(17.*p.y+i)+i*17.24;
      let seed = hash(vec2f(floor(at),i+5.));
      let x = fract(at)-.187-seed*.57;
      let width = .034+.117*seed+.019*(1.-p.y)+.043*moss;
      let trunk = 1.-smoothstep(width-.016,width+.032,abs(x));
      let bark = vec3f(.038,.14,.132)+vec3f(.14,.221,.104)*(seed+smoothstep(.0,.194,x));
      let mask = smoothstep(.061,.517,abs(p.x-sun.x)+.31-.156*i);
      let bank = .294-.182*i+.361*(moss-.51)+.153*(leaves-.5);
      let brush = smoothstep(-.05,.049,bank-p.y);
      let greens = mix(vec3f(.021,.148,.161),vec3f(.581,.746,.128),leaves*(1.17-.292*i));
      c = mix(c,bark,trunk*mask*(.312+.287*i));
      c = mix(c,greens,brush*(.42+.204*i));
    }
    let veil = smoothstep(.35,.722,moss+.52*(leaves-.52)+p.y*.429);
    c = mix(c,vec3f(.034,.191,.126)+vec3f(.489,.644,.127)*leaves,
      smoothstep(.198,.54,p.y)*veil*smoothstep(.096,.43,d));
    c += vec3f(1.,.876,.427)*(.527*ray*exp(-1.83*d)+.748*exp(-7.3*d));
    c += vec3f(.17,.33,.238)*exp(-9.45*abs(p.y+.074))*moss;
    return c;
  }

  fn pollen(p: vec2f, size: f32, drift: f32) -> vec3f {
    let at = p*size+u.time*vec2f(-.093,.218)*drift;
    let seed = hash(floor(at));
    let offset = .217*sin(u.time+vec2f(31.,14.)*seed);
    let d = length(fract(at)-.5-offset);
    let r = .016+.034*hash(floor(at)+.61);
    let body = 1.-smoothstep(r*.37,r,d);
    let glint = (.641+.359*sin(u.time*2.+seed*11.))*(body+.67*exp(-12.*d));
    return vec3f(1.,.982,.357)*smoothstep(.683,.93,seed)*glint;
  }
`
