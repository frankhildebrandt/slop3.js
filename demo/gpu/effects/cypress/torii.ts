export const torii = /* wgsl */ `
  fn panel(p: vec2f, size: vec2f) -> f32 {
    let q = abs(p)-size;
    return 1.-smoothstep(-.003,.003,max(q.x,q.y));
  }

  fn gate(point: vec2f, k: f32, behind: vec3f) -> vec3f {
    let p = vec2f(abs(point.x),point.y);
    let red = vec3f(.814,.166,.093);
    let black = vec3f(.078,.03,.073);
    let inset = p.x-.489+.036*p.y;
    let beam = panel(vec2f(inset,p.y-.495),vec2f(.048,.516));
    let shade = .57+.23*cos(inset*64.)-.17*sign(point.x)*sin(inset*44.);
    var rgb = mix(behind,mix(black,red*shade,smoothstep(.139,.144,p.y)),beam);
    rgb = mix(rgb,red*.546,panel(p-vec2f(0.,.77),vec2f(.639,.032)));
    let arch = p.y-p.x*p.x*p.x*.163;
    rgb = mix(rgb,red,panel(vec2f(p.x,arch-.922),vec2f(.72,.053)));
    rgb = mix(rgb,black,panel(vec2f(p.x,arch-.994),vec2f(.773,.027)));
    rgb = mix(rgb,vec3f(1.06,.502,.153),panel(vec2f(p.x,arch-.972),vec2f(.755,.0035)));
    rgb = mix(rgb,black,panel(p-vec2f(0.,.84),vec2f(.058,.084)));
    rgb = mix(rgb,vec3f(1.11,.638,.16),panel(p-vec2f(0.,.84),vec2f(.026,.044)));
    let cable = p.y-.658-.317*p.x*p.x;
    let rope = step(p.x,.441)*(1.-smoothstep(.003,.008,abs(cable)));
    rgb = mix(rgb,vec3f(.79,.458,.106),rope);
    let paper = abs(fract((p.x+.017*cable)*8.+.5)-.5);
    if (p.x<.4 && paper<.079 && cable<0. && cable>-.046) { rgb=vec3f(.979,.789,.583); }
    let pendulum = .304+.019*sin(u.time*1.68+k)*sign(point.x);
    let d = p-vec2f(pendulum,.554);
    let flame = length(d*vec2f(1.,.69));
    let heat = .84+.16*sin(u.time*3.21+k);
    let lantern = u.knobs.z*heat;
    rgb = mix(rgb,black,panel(d-vec2f(0.,.037),vec2f(.003,.096)));
    rgb = mix(rgb,black,panel(d,vec2f(.038,.084)));
    rgb = mix(rgb,vec3f(.354,.06,.056)+lantern*vec3f(1.42,.792,.173)*(.79+.17*cos(349.*d.y)),
      1.-smoothstep(.055,.059,flame));
    return rgb + lantern*vec3f(1.39,.398,.064)*(exp(-9.*flame)+exp(-34.*flame));
  }
`
