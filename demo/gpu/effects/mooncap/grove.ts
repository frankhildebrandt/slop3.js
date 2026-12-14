export const grove = /* wgsl */ `
  fn trees(p: vec2f) -> vec3f {
    let q = p+vec2f(.043*u.look.x+.052*(u.travel-.5),.037*u.look.y);
    let mist = skyCloud(q*vec2f(4.7,7.4)+.024*u.time,1.);
    let haze = vec3f(.316,.233,.74)*(.43+.88*mist);
    let moon = length(q-vec2f(.25,.235));
    var c = mix(vec3f(.014,.031,.118),haze,.7+.23*sin(q.x*8.3+2.*q.y));
    c += vec3f(.41,.74,1.)*(.7*exp(-4.93*moon)+.31*exp(-46.*abs(moon-.112)));
    c = mix(c,vec3f(.737,.969,1.),cover(moon-.109,.002));
    for(var i=0;i<4;i++){
      let layer = f32(i);
      let a = q.x*(8.1-layer*1.02)+layer*19.24+q.y*.22+.083*sin(6.*q.y+layer);
      let seed = hash(vec2f(floor(a),layer));
      let x = fract(a)-.21-.52*seed+.03*sin(13.*q.y+seed*51.);
      let w = .041+.11*seed+.36*max(0.,.02-q.y);
      let line = abs(x)-w;
      let bark = .72+.45*skyNoise(vec2f(29.*x,4.*q.y));
      let tone = mix(vec3f(.187,.17,.418),vec3f(.015,.017,.12),.31*layer)*bark;
      let distance = min(1.,abs(q.x-.24)*2.+layer*.069)*smoothstep(.08,.18,moon);
      c = mix(c,tone+.15*haze,.86*distance*cover(line,.007));
    }
    let streaks = skyNoise(vec2f(9.*q.x-5.2*q.y-.085*u.time,.77));
    c += vec3f(.176,.356,.417)*streaks*exp(-4.*abs(q.x-.12-.64*q.y));
    c += .73*haze*exp(-11.*abs(q.y+.058));
    return c;
  }
  fn fern(p: vec2f, origin: vec2f, direction: vec2f) -> f32 {
    let h = dot(p-origin,direction)/dot(direction,direction);
    if (h<0. || h>1.) { return 0.; }
    let normal = vec2f(-direction.y,direction.x);
    let curl = .146*h*h+.053*sin(h*3.14+.81*u.time)*u.knobs.z;
    let x = dot(p-origin,normal)/dot(normal,normal)+curl;
    let a = abs(x);
    let width = .173*sin(h*3.14);
    let frond = abs(fract(12.*(h-a*.93-a*a*1.6))-.5);
    let d = max(a-width,frond*.068-.023*(1.-smoothstep(.05,width+.071,a)));
    return cover(min(d,a-.011*(1.-h)),.005);
  }
  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let uv = screen(pixel.xy);
    let p = uv/min(1.,.94*u.size.x/u.size.y)-.032*u.look;
    var c = trees(uv);
    let moss = skyCloud(p*vec2f(5.,24.),1.);
    let bank = p.y+.177+.091*cos(6.*p.x)+.129*(.51-moss);
    let ground = mix(vec3f(.011,.015,.094),vec3f(.053,.36,.31),moss*exp(-8.*abs(bank)));
    c = mix(c,ground,cover(bank,.006));
    let coral = vec3f(.977,.156,.249);
    let lilac = vec3f(.546,.184,1.);
    let aqua = vec3f(.046,.716,.791);
    c = mushroom(c,p,vec2f(.31,-.21),.142,.28,lilac);
    c = mushroom(c,p,vec2f(-.36,-.245),.113,-.32,aqua);
    c = mushroom(c,p,vec2f(-.137,-.265),.259,.244,coral);
    c = mushroom(c,p,vec2f(.154,-.311),.149,-.17,vec3f(1.,.321,.104));
    c = mushroom(c,p,vec2f(.303,-.329),.078,.48,coral);
    c = mushroom(c,p,vec2f(-.22,-.319),.064,-.44,lilac);
    c = mix(c,vec3f(.018,.047,.095)+.19*aqua*moss,cover(bank+.18,.012));
    for(var i=0;i<3;i++){
      let j = f32(i);
      let wind = sin(u.time*.86+j)*.033*u.knobs.z;
      let l = fern(p,vec2f(-.68,-.43),vec2f(.135+.13*j+wind,.656-.201*j));
      let r = fern(p*vec2f(-1.,1.),vec2f(-.59,-.46),vec2f(.083+.14*j-wind,.54-.13*j));
      c = mix(c,vec3f(.007,.064,.111)+aqua*(.029+.129*moss),max(l,r));
    }
    let strand = 149.*p.x+u.time*.54*u.knobs.z+5.*p.y;
    let tuft = hash(vec2f(floor(strand),9.));
    let grass = p.y+.337-.18*abs(p.x)+.056*(tuft-.5);
    c = mix(c,vec3f(.009,.024,.082)+aqua*.125*tuft*exp(-13.*abs(grass)),cover(grass+.054*abs(fract(strand)-.5),.009));
    let spores = p*vec2f(29.,31.)+vec2f(.62*sin(7.91*p.y+.26*u.time),1.32*sin(8.4*p.x)-.29*u.time);
    let seed = hash(floor(spores));
    let offset = vec2f(hash(floor(spores)+36.7),hash(floor(spores)+77.));
    let dust = exp(-16.*length(fract(spores)-.16-.68*offset));
    c += vec3f(.31,.67,.78)*dust*smoothstep(.58,.98,seed);
    return finish(c,pixel.xy);
  }
`
