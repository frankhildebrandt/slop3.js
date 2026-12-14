export const bridge = /* wgsl */ `
  fn ink(d: f32) -> f32 { return 1.-smoothstep(-.83/u.size.y, .83/u.size.y, d); }

  fn bridge(p: vec2f, sky: vec3f) -> vec3f {
    let x = abs(p.x);
    let deck = -.176+.109*x*x;
    let y = p.y-deck;
    let tower = abs(x-.404);
    let cable = select(.054+.671*x*x,.164-.394*(x-.404),x>.404);
    let plank = vec3f(.183,.047,.072);
    let rail = vec3f(.966,.229,.078);
    let flash = vec3f(1.08,.857,.428);
    let bolt = abs(fract(x*34.65+.5)-.5);
    var c = mix(sky,plank,ink(abs(y-cable)-.0037));
    let hanger = ink(bolt*.029-.0013)*step(0.,y)*step(y,cable);
    c = mix(c,plank,hanger);
    c = mix(c,rail,ink(abs(y-cable-.001)-.0019));
    c = mix(c,plank,ink(abs(y)-.013));
    c = mix(c,rail,ink(abs(y-.005)-.008));
    c = mix(c,rail,ink(abs(y-.028)-.003));
    c = mix(c,plank,ink(tower-.013)*step(-.029,y)*step(y,.192));
    c = mix(c,rail,ink(tower-.008)*step(-.027,y)*step(y,.192));
    for (var i=0; i<2; i++) {
      let h = y-.191+.041*f32(i);
      c = mix(c,plank,ink(max(tower-.029,abs(h)-.006)));
      c = mix(c,rail,ink(max(tower-.029,abs(h-.003)-.003)));
    }
    let orb = length(vec2f(tower,y-.207));
    let lamp = length(vec2f(bolt*.029,y-.029));
    c += flash*(.83*ink(orb-.009)+.67*exp(-78.*orb)+.9*ink(lamp-.0027));
    return c;
  }
`
