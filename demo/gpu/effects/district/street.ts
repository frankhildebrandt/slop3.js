import { coat } from '../../../../examples/webgpu-surface-weather.js'
import { shops } from './shops.js'

export const street = [shops, ...coat, /* wgsl */ `
  @group(0) @binding(1) var roofs: texture_2d<f32>;

  fn asphalt(p: vec3f) -> vec4f {
    let w = wetFloor(p,u.time,u.knobs.x,roofs);
    let x = abs(p.x);
    let st = p.xz * vec2f(1.85,1.);
    let joint = min(abs(fract(st.x)-.5),abs(fract(st.y)-.5));
    let paint = step(abs(x-2.6),.055) + step(abs(p.x),1.97) * step(abs(p.z+6.),1.1) * step(.54,fract(p.x*2.));
    let grit = hash(floor(p.xz*157.));
    let surface = vec3f(.016,.022,.047) * (.57+grit*.6) * smoothstep(.0,.045,joint);
    let side = mix(vec3f(.045,.6,1.),vec3f(1.,.015,.22),smoothstep(-1.,1.,p.x));
    let light = side*(.035 + .22*smoothstep(1.9,4.,x));
    let road = surface+light*(.25+w.y)*(.6+grit*.56)+paint*vec3f(.21,.159,.078);
    let gloss = saturate(w.y*.45 + w.z*.64 + w.w*.74) * (.65 + .35*grit);
    return vec4f(road + w.w*vec3f(.35,.2,.48),gloss);
  }

  @fragment fn fragment(@builtin(position) px: vec4f) -> Surface {
    let cam = alley();
    let eye = cam[3].xyz;
    let rd = (cam * vec4f(viewRay(px.xy/u.size),0.)).xyz;
    let floorT = -eye.y/min(-.00001,rd.y);
    let floorColor = asphalt(eye+rd*min(floorT,34.));
    let side = sign(rd.x);
    let wallT = (side*4.-eye.x)/(rd.x+.000001);
    var t = min(99., floorT);
    var c = skyline(normalize(rd));
    var gloss = 0.;
    if(t < 80.) { c = floorColor.rgb; gloss = floorColor.a; }
    let wall = eye+rd*wallT;
    if(wallT>0. && wallT<t && wall.z> -32. && wall.y < 13.+hash(floor(wall.xz*.26))*6.) {
      t=wallT;
      c=facade(wall);
      gloss=0.;
    }

    for (var i = 0; i < 11; i++) {
      let k = f32(i);
      let z = 4.2 - k*3.08 + side*.56;
      let hit = (z-eye.z)/rd.z;
      if (hit<=.1 || hit>=t) { continue; }
      let p = eye+rd*hit;
      let x = abs(p.x);
      let seed = hash(vec2f(k+17.,side));
      let center = vec2f(3.14+seed*.32,4.66+seed*1.32);
      let q = vec2f(x,p.y) - center;
      let signUv = q / vec2f(.42+seed*.21,1.53+seed*.9);
      let wire = p.y - (6.14 + 1.42*sin(k*8.2) + p.x*p.x*.118 + .23*p.x);
      let arch = k == 5. || k == 8.;
      if(all(abs(signUv)<vec2f(1.))) {
        t=hit; c=banner(signUv,seed); gloss=0.;
      } else if(arch && (abs(x-2.44)<.123 || abs(p.y-3.47)<.17 || abs(p.y-3.91-.038*x*x)<.087) && p.y<4.6) {
        t=hit; gloss=0.;
        let edge = min(abs(x-2.36),abs(p.y-3.38));
        c=vec3f(.17,.008,.027) + pink*tube(edge,.026);
      } else if(abs(wire)<.016 || abs(wire-.17+.045*p.x)<.009 || abs(wire-.34)<.016) {
        t=hit; c=vec3f(.01,.016,.037); gloss=0.;
      } else if(i%2==0 && abs(wire+.24)<.24 && x<3.1) {
        let orb = vec2f(fract(p.x*1.42)-.5,wire*1.83+.48);
        let radius = length(orb*vec2f(1.19,1.));
        if(radius<.32 || abs(orb.x)<.011) {
          t=hit; gloss=0.;
          c = amber * (1.-smoothstep(.11,.32,radius)) * (1.+.2*sin(p.y*124.));
        }
      }
    }
    let fog = 1.-exp(-.029*min(t,33.));
    c=mix(c,vec3f(.016,.025,.093),fog*.78);
    return Surface(vec4f(c,gloss),depthOf(t));
  }
`].join('\n')
