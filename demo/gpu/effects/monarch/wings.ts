export const wings = /* wgsl */ `
  fn enamel(t: f32, a: f32, upper: bool) -> vec3f {
    let ink = vec3f(.057,.025,.069);
    let gold = vec3f(1.23,.719,.121);
    let scale = select(3.1,5.8,upper);
    let spoke = a*scale+.31*t+.12*sin(a*8.+t*2.);
    let edge = abs(fract(spoke)-.5);
    let cell = t+.04*edge+.016*cos(6.28*spoke);
    let crossVein = abs(cell-.56+.05*sin(12.*a));
    let bar = select(.11,.22,upper)*smoothstep(.51,.95,cos((a-.47)*3.));
    let black = max(crossVein*-.96+.013,edge-.431);
    var rgb = mix(vec3f(.875,.143,.04),gold,.21+.67*t+.11*sin(a*13.));
    rgb *= .69+.31*smoothstep(.07,.33,t);
    let split = select(-.2,black,upper && a>.23 && a<.89);
    let vein = edge+.018/max(.09,t)-.474;
    let channel = max(max(cell-.854+bar,.072-t),max(.35*vein,split));
    rgb = mix(rgb,ink,smoothstep(-.005,.005,channel));
    if (upper && a>.18 && a<1.12 && length(vec2f((cell-.736)*15.,edge*2.83))<1.) {
      rgb = mix(gold,vec3f(1.14,1.03,.79),smoothstep(.42,.79,a));
    }
    let dotA = fract(a*scale*2.+.1)-.5;
    let dotB = fract(a*scale*2.+.6)-.5;
    let spots = min(length(vec2f(dotA*5.,(t-.953)*53.)),length(vec2f(dotB*5.8,(t-.893)*38.)));
    if (spots<1.) { rgb=vec3f(1.,.944,.733); }
    return rgb;
  }

  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let pos = screen(pixel.xy);
    let shift = u.knobs.z-.5;
    let s = min(1.,.93*u.size.x/u.size.y);
    let origin = vec2f(s*(.036+shift*.42+.048*sin(u.time*1.1)),.133+.035*cos(u.time*1.74)+.062*shift);
    let q = (pos-origin-.045*u.look)/(.266*s);
    let a = .248+.147*sin(u.time*1.23)+.48*shift;
    let r = mat2x2f(cos(a),sin(a),-sin(a),cos(a))*q;
    let flap = .58+.52*sin(10.34*u.time+u.travel*3.8);
    let fan = cos(flap+.117*sign(r.x));
    let p = vec2f(abs(r.x)/fan,r.y-.29*abs(r.x)*sin(flap));
    let ink = vec3f(.037,.021,.052);
    let body = length(vec2f(r.x*19.,(r.y+.077)*2.84));
    let antenna = abs(abs(r.x)-.029-.106*(r.y-.24)-.69*(r.y-.24)*(r.y-.24));
    let head = distance(vec2f(abs(r.x),r.y),vec2f(.017,.238));
    if (body<1. || head<.046 || (r.y>.24 && r.y<.624 && antenna<select(.0075,.018,r.y>.581))) {
      let shine = .13*smoothstep(.38,.66,body)*step(.5,sin(r.y*91.))*step(r.y,.21);
      return finish(ink+shine,pixel.xy);
    }
    let front = p-vec2f(.0,.101);
    let theta = atan2(front.y,front.x);
    let radius = 1.246/(1.+1.46*(theta-.57)*(theta-.57)+.54*max(0.,theta-.69));
    let t = length(front)/radius;
    let lower = (p-vec2f(.361,-.216))*vec2f(2.47,2.16);
    let phi = atan2(lower.y,lower.x);
    let rear = length(lower)+.033*cos(13.*phi);
    var rgb = ink;
    if (t<1. && theta>-.301) {
      rgb = enamel(t,theta,true);
    } else if (rear<1.) {
      let v = atan2(-p.y,p.x);
      rgb = enamel(max(rear,length(p)*.93),v,false);
    } else { discard; }
    let light = .89+.14*fan+.04*hash(pixel.xy);
    return finish(rgb*light,pixel.xy);
  }
`
