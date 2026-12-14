export const palace = /* wgsl */ `
  fn soft(d: f32) -> f32 {
    let width = .84 / u.size.y;
    return 1. - smoothstep(-width,width,d);
  }

  fn tower(sky: vec3f, point: vec2f, size: f32) -> vec3f {
    let p = point / size;
    let x = abs(p.x);
    let cap = max((p.y-.24)*.32,0.);
    let ledge = .032 * (1.-smoothstep(.047,.058,abs(p.y-.164)));
    let shaft = max(x-.105+cap-ledge,p.y-.22);
    let dome = length((p-vec2f(0.,.213))*vec2f(1.,.86))-.114;
    let spire = max(x-.037+.43*(p.y-.319),abs(p.y-.35)-.046);
    let tip = min(spire, length(p-vec2f(0.,.405))-.012);
    let mask = min(min(shaft,dome),tip);
    let groove = sin(139.*p.x + 2.4*p.y);
    let stone = .5+.22*groove + .28*sin(p.y*7.);
    let gold = mix(vec3f(.796,.288,.057),vec3f(1.,.905,.478),smoothstep(-.15,.087,-p.x));
    var color = vec3f(.195,.107,.291) + vec3f(.392,.24,.134)*stone;
    if (p.y > .226 || abs(p.y-.20)<.014 || abs(p.y-.136)<.006) {
      let rib = sin(15.*atan2(p.x,max(.01,p.y-.2)));
      color = gold*(.76+.18*rib+.15*groove);
    }
    let cell = vec2f(fract(p.x*16.+.5)-.5,fract((p.y-.1)*5.3)-.5);
    let arch = max(abs(cell.x)-.22,abs(cell.y)-.294+.51*cell.x*cell.x);
    color = mix(color,vec3f(1.,.715,.319),soft(arch*.09)*step(p.y,.1));
    let border = step(.22,p.y) * step(p.y,.237);
    color *= .49+.59*smoothstep(-.081,.07,-p.x);
    color += vec3f(1.,.632,.295)*(.41*border + .23*exp(-418.*abs(mask)));
    color *= 1.-.45*exp(-28.*abs(p.y-.116));
    return mix(sky,color,soft(mask*size));
  }

  fn staff(sky: vec3f, point: vec2f) -> vec3f {
    let p = point - vec2f(-.044,.352);
    let x = abs(p.x);
    let finial = length(vec2f(x-.303,p.y))-.021;
    let shaft = max(x-.295,abs(p.y)-.008);
    let diamond = abs(x-.332)+abs(p.y)*1.68-.018;
    let gold = vec3f(.648,.24,.055)+vec3f(.487,.58,.381)*smoothstep(-.011,.007,p.y);
    let shine = exp(-670.*abs(p.y-.0035));
    let wire = abs(abs(p.x)+1.72*p.y-.237)-.0029;
    let cord = max(-p.y,wire);
    let shape = min(min(cord,shaft),min(diamond,finial));
    var color = mix(sky,gold+shine*.46,soft(shape));
    let strap = max(abs(p.y-.003)-.017,abs(fract((p.x+.243)*14.4)-.5)*.069-.013);
    color = mix(color,vec3f(.788,.071,.084),soft(max(strap,x-.245)));
    let pin = length(vec2f((fract((p.x+.243)*14.4)-.5)*.069,p.y-.008));
    return mix(color,gold,soft(max(pin-.0058,x-.244)));
  }

  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let screenUV = screen(pixel.xy);
    let p = screenUV - .052*u.look;
    let q = p*vec2f(3.7,6.3) - vec2f(.012*u.time+.52*u.travel,.2);
    let haze = skyCloud(q,.0);
    let sun = p - vec2f(.435,.26);
    let d = length(sun);
    var color = mix(vec3f(1.,.407,.274),vec3f(.138,.097,.397), smoothstep(-.136,.475,p.y+.089*haze));
    color += vec3f(.932,.616,.282)*exp(-5.*d);
    color = mix(color,vec3f(1.,.962,.726),soft(d-.095));
    color += vec3f(1.,.69,.216)*.56*soft(abs(d-.123)-.001);
    color += vec3f(.97,.649,.384)*smoothstep(.48,.73,haze)*.41;
    for (var i=0; i<3; i++) {
      let layer = f32(i);
      let x = p.x+layer*3.5;
      let ridge = .036-.104*layer + .38*(skyNoise(vec2f(x*4.,2.))-.56)
        + .13*skyNoise(vec2f(x*16.,1.)) + .023*skyNoise(vec2f(x*66.,3.));
      let slope = p.y-ridge;
      let stone = mix(vec3f(.69,.236,.281),vec3f(.17,.091,.289),layer*.5);
      color = mix(color,stone+.081*haze,soft(slope-.001)*.86);
    }
    let yard = p + .14*u.look;
    color = tower(color,yard-vec2f(-.728,-.236),.93);
    color = tower(color,yard-vec2f(.407,-.37),.742);
    color = tower(color,yard-vec2f(.724,-.146),1.12);
    color = tower(color,yard-vec2f(-.426,-.189),1.13);
    let cloud = skyCloud(vec2f(p.x*4.8-.029*u.time, p.y*7.1),1.);
    let bank = smoothstep(.41,.71,cloud-p.y-.144);
    color = mix(color,mix(vec3f(.262,.139,.347),vec3f(1.,.689,.498),smoothstep(.32,.67,cloud)),bank);
    let dust = q*vec2f(8.,4.);
    let glint = hash(floor(dust));
    let offset = .2 + .59*vec2f(hash(floor(dust)+1.),hash(floor(dust)+7.));
    let mote = length(fract(dust)-offset);
    color += vec3f(1.,.77,.41)*smoothstep(.61,.99,glint)*exp(-21.*mote);
    let local = screenUV / min(1.,u.size.x/u.size.y*1.23);
    return finish(staff(color,local),pixel.xy);
  }
`
