export const engine = /* wgsl */ `
  const ink = vec3f(.038,.046,.103);
  const enamel = vec3f(.841,.091,.096);
  const trim = vec3f(1.19,.685,.245);
  const light = vec3f(1.35,1.09,.56);

  fn wheel(c: vec3f, p: vec2f, r: f32) -> vec3f {
    let d = length(p);
    let spokes = .5+.5*cos(10.*(atan2(p.y,p.x)+track.camera.z/r));
    var hub = mix(ink,vec3f(.52,.274,.227),smoothstep(.71,.96,spokes));
    hub = mix(hub,trim,mask(d-.005));
    hub = mix(hub,vec3f(.862,.465,.284),mask(abs(d-r+.004)-.0013));
    return mix(c,hub,mask(d-r));
  }

  fn carriage(c: vec3f, p: vec2f) -> vec3f {
    var a = mix(c,ink,rect(p-vec2f(0.,.043),vec2f(.15,.011)));
    let end = abs(p.x);
    let rounded = vec2f(end,p.y);
    a = wheel(a,rounded-vec2f(.099,.021),.022);
    a = wheel(a,rounded-vec2f(.054,.021),.022);
    let panel = rect(p-vec2f(0.,.093),vec2f(.133,.045));
    let spot = fract((p.x+.12)*25.);
    var body = enamel*(.56+3.7*p.y) + .06*spot;
    body = mix(body,trim,mask(abs(p.y-.074)-.002));
    body = mix(body,vec3f(.96,.576,.324),rect(p-vec2f(0.,.106),vec2f(.126,.026)));
    let pane = vec2f((spot-.5)*.04,p.y-.105);
    let window = rect(pane,vec2f(.016,.019));
    let seat = hash(vec2f(floor((p.x+.12)*25.),3.));
    let silhouette = mask(length(pane+vec2f(.012*(seat-.5),.014+seat*.012))-.012);
    body = mix(body,mix(light,ink,.76*silhouette),window);
    body = mix(body,ink,mask(end-.133)*step(.119,end));
    a = mix(a,body,panel);
    let roof = rect(p-vec2f(0.,.141),vec2f(.136,.009));
    return mix(a,ink+vec3f(.34,.21,.148)*smoothstep(.138,.15,p.y),roof);
  }

  fn locomotive(c: vec3f,p: vec2f) -> vec3f {
    var a = mix(c,ink,rect(p-vec2f(0.,.062),vec2f(.149,.015)));
    let chisel = vec2f(p.x-.131+.61*(p.y-.03),p.y-.039);
    a = mix(a,enamel,rect(chisel,vec2f(.018,.026)));
    let stem = vec2f(p.x-.083,p.y-.135);
    a = mix(a,ink,rect(stem,vec2f(.015+.007*smoothstep(.012,.036,stem.y),.041)));
    a = mix(a,trim,rect(stem-vec2f(0.,.031),vec2f(.021,.002)));
    a = mix(a,trim,mask(length(p-vec2f(.012,.132))-.018));
    a = mix(a,ink,rect(p-vec2f(-.088,.115),vec2f(.044,.051)));
    a = mix(a,enamel,rect(p-vec2f(-.088,.115),vec2f(.04,.048)));
    a = mix(a,ink,rect(p-vec2f(-.089,.168),vec2f(.054,.008)));
    a = mix(a,light,rect(vec2f(abs(p.x+.088)-.017,p.y-.132),vec2f(.013,.022)));
    let band = fract(20.*p.x);
    let shine = exp(-abs(p.y-.122)*141.);
    var boiler = mix(ink,vec3f(.296,.366,.457),.17+.75*shine);
    boiler = mix(boiler,trim*(.61+.56*shine),mask(.885-band));
    a = mix(a,boiler,rect(p-vec2f(.036,.104),vec2f(.085,.034)));
    a = mix(a,enamel,rect(p-vec2f(0.,.064),vec2f(.146,.009)));
    a = mix(a,trim,rect(p-vec2f(0.,.072),vec2f(.138,.002)));
    for(var j=0;j<3;j++){ a = wheel(a,p-vec2f(-.099+.066*f32(j),.032),.032); }
    a = wheel(a,p-vec2f(.091,.023),.023);
    let turn = -track.camera.z/.032;
    let rod = p-.014*vec2f(cos(turn),sin(turn));
    a = mix(a,trim,rect(rod-vec2f(-.033,.032),vec2f(.072,.004)));
    let bulb = p-vec2f(.126,.114);
    a = mix(a,light,mask(length(bulb)-.012));
    return a+vec3f(1.1,.59,.191)*exp(-43.*length(bulb))+.18*trim*exp(-47.*abs(bulb.y)-5.*abs(bulb.x))*step(0.,bulb.x);
  }
`
