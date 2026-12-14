export const submarine = /* wgsl */ `
  fn pill(q: vec2f, span: f32) -> f32 {
    return length(vec2f(max(abs(q.x)-span,0.),q.y));
  }
  fn fill(d: f32) -> f32 { return 1.-smoothstep(-.9/u.size.y,.9/u.size.y,d); }

  fn submersible(p: vec2f, water: vec3f) -> vec3f {
    let nav = vec3f(.039,.093,.121);
    let orange = vec3f(1.,.382,.044);
    let gold = vec3f(1.21,.831,.129);
    let lamp = vec3f(.69,1.,.985);
    let thickness = .048+.009*sin(21.*p.x);
    let hull = pill(p,.091)-thickness;
    let y = abs(p.y);
    let shadow = exp(-21.*max(0.,pill(p+vec2f(.014,.034),.125)-.047));
    var c = water*(1.-.76*shadow);
    let fin = max(abs(p.x+.121-.217*y)-.021,y-.079);
    let tail = max(abs(p.x+.162)-.009,y-.039*abs(sin(u.time*17.)));
    c = mix(c,nav,fill(min(fin-.004,tail-.002)));
    c = mix(c,orange+gold*.52*step(.059,y),fill(fin));
    c = mix(c,gold,fill(tail));
    let plane = max(abs(p.x-.018+.24*y)-.027,y-.086);
    c = mix(c,nav,fill(plane-.004));
    c = mix(c,orange+.44*gold*step(y,.075),fill(plane));
    c = mix(c,nav,fill(hull-.005));
    let band = 1.-smoothstep(.002,.0035,abs(abs(p.x+.068)-.012));
    let paint = mix(orange,gold,.38+.47*cos(53.*p.y-1.));
    c = mix(c,paint*(1.-.8*band)+.37*exp(-321.*abs(p.y-.022)),fill(hull));
    c = mix(c,nav,fill(pill(p+vec2f(.027,0.),.027)-.027));
    c = mix(c,orange+.15,fill(pill(p+vec2f(.027,-.003),.024)-.019));
    for (var i=0; i<3; i++) {
      let d = length(p+vec2f(.05-f32(i)*.025,-.003));
      c = mix(c,nav,fill(d-.0097));
      c = mix(c,lamp,fill(d-.0056));
    }
    let port = length(p-vec2f(.083,.0));
    c = mix(c,nav,fill(port-.04));
    c = mix(c,vec3f(.008,.324,.53)+lamp*(.74*smoothstep(.021,.035,port)+.49*step(.016,p.y)),fill(port-.033));
    let light = length(p-vec2f(.145,.0));
    return c+lamp*(1.2*fill(light-.009)+.91*exp(-59.*light));
  }
`
