export const ferryman = /* wgsl */ `
  const wood = vec3f(.121,.039,.049);
  const gold = vec3f(1.,.548,.135);
  const cloth = vec3f(.756,.085,.021);
  const pitch = vec3f(.021,.037,.069);

  fn pivot(side: f32) -> vec2f {
    return vec2f(-.031*side,.075-.012*side);
  }

  fn reach(side: f32) -> vec2f {
    let travel = .309*sin(oar.x);
    return vec2f(travel-.167*side*cos(oar.x),-.133*side+.197*oar.y+.035*travel);
  }

  fn blade(p: vec2f, side: f32, color: vec3f) -> vec3f {
    let a = pivot(side);
    let b = a+reach(side);
    let shaft = bar(p, mix(a,b,-.29),b,.0054);
    let paddle = bar(p, mix(a,b,.734),b,.0152);
    let light = bar(p+vec2f(.0,-.003),a,b,.00154);
    var c = mix(color,wood,ink(min(shaft,paddle)));
    c = mix(c,vec3f(.497,.166,.089),ink(paddle+.002));
    c = mix(c,gold,ink(light));
    let wake = abs(length((p-b)*vec2f(1.,5.))-.062+.022*sin(u.time*6.));
    let dip = smoothstep(.02,.21,-oar.y)*step(.0,side);
    c = mix(c,jade*.499,ink(paddle)*dip*.79);
    return c + jade*ink(wake-.005)*dip*.86;
  }

  fn traveller(p: vec2f, color: vec3f) -> vec3f {
    let h = vec2f(-.045+.028*oar.x,.192+.013*oar.y);
    let q = p-h;
    let hand = pivot(1.) - .29*reach(1.);
    let torso = bar(p,vec2f(-.083,.087),h,.038);
    let head = min(length(q-vec2f(.009,.045))-.032,bar(q,vec2f(.024,.036),vec2f(.047,.029),.004));
    let hat = max(abs(q.x)*.41+q.y-.116,.063-.058*q.x-q.y);
    let band = abs(q.y-.067-.058*q.x);
    let elbow = h+vec2f(-.012,-.074);
    let arm = min(bar(p,elbow,h,.026),bar(p,elbow,hand,.018));
    let trim = abs(q.y+.013);
    var c = mix(color,pitch,ink(min(torso,head)));
    c = mix(c,vec3f(.079,.212,.235),ink(torso+.005)*(1.-smoothstep(-.05,.03,q.x)));
    c = mix(c,cloth,ink(max(torso-.005,trim-.012)));
    c = mix(c,vec3f(.248,.479,.455),ink(arm)*.73);
    c = mix(c,pitch,ink(arm+.004));
    c = mix(c,vec3f(.983,.498,.187),ink(length(p-hand)-.011));
    let scarf = abs(q.y+.019+.011*sin(q.x*41.+u.time*3.1)+q.x*.061);
    c = mix(c,cloth,ink(max(scarf-.01,abs(q.x+.11)-.082)));
    let straw = gold * (.56+.31*fract(143.*q.x)+.21*step(q.x,0.));
    c = mix(c,select(straw,wood,band<.0058),ink(hat));
    return c;
  }

  fn bob(q: vec2f) -> vec2f {
    return q - vec2f(.0,.006*sin(2.3*u.time)+q.x*.022*cos(1.8*u.time));
  }

  fn skiff(p: vec2f, background: vec3f) -> vec3f {
    let t = u.time;
    let prow = .068 + .091*pow(abs(p.x/.393),3.);
    let top = p.y-prow;
    let base = .116*pow(abs(p.x/.39),4.)-.013;
    let hull = max(max(top,base-p.y),abs(p.x-.011)-.394);
    var c = blade(p,-1.,background);
    let rod = bar(p,vec2f(.237,.083),vec2f(.215,.245),.0035);
    let hook = bar(p,vec2f(.216,.23),vec2f(.286,.221),.0035);
    let line = bar(p,vec2f(.267,.224),vec2f(.267,.17),.0015);
    c = mix(c,pitch,ink(min(line,min(rod,hook))));
    c = traveller(p,c);
    c = mix(c,wood+.037*sin(top*324.),ink(hull));
    c = mix(c,cloth,ink(max(hull,abs(top+.009)-.010)));
    c = mix(c,gold,ink(max(hull,min(abs(top+.002),abs(top+.026))-.0023)));
    let studs = length(vec2f(fract(22.*p.x)-.5,22.*(top+.043)));
    let rivets = ink(hull)*(1.-smoothstep(.055,.109,studs));
    c = mix(c,vec3f(1.,.49,.058),rivets);
    let lamp = p-vec2f(.267,.169);
    let light = glow(lamp,.027+.0013*sin(7.*t));
    c = mix(c,wood,ink(max(abs(lamp.x)-.022, abs(abs(lamp.y)-.024)-.0035)));
    return c + light;
  }
`
