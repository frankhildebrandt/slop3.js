import { snow } from './snow.js'

export const surface = snow + /* wgsl */ `
  fn spin(p: vec3f) -> vec3f {
    return tilt(yaw(p,.401+.219*u.look.x),.109-.093*u.look.y);
  }

  @vertex fn mesh(@builtin(vertex_index) i: u32) -> Surface {
    let v = corner(2u*i);
    let f = corner(2u*i+1u);
    let a = motion.data[0];
    var p = v.xyz;
    var n = f.xyz;
    if(f.w==0. || f.w==3.) {
      let angle = select(.056*sin(u.time*1.8),atan(a.z),f.w==3.);
      p = roll(p,angle)+vec3f(a.xy,0.);
      n = roll(n,angle);
    } else {
      let t = select(clamp(p.x/8.96+.5,0.,1.),step(0.,p.x),f.w==2.);
      p.y += .19+1.12*t-35.84*a.w*t*(1.-t);
    }
    let q = spin(p);
    let aspect = u.size.x/u.size.y;
    let k = .313*min(1.,1.47*aspect);
    let center = spin(vec3f(a.xy,0.)).xy-vec2f(min(.14,.082*aspect)*a.x,.706);
    return Surface(clip((q.xy-center)*k,q.z),v,spin(n),vec4f(q,f.w));
  }

  fn glazing(v: Surface) -> vec3f {
    let p = v.local.xyz;
    let uv = vec2f(select(p.x,p.z,abs(p.x)>.486),p.y+1.25);
    let x = uv.x+.112*motion.data[0].x-.39*u.look.x;
    let ridge = .267+.061*sin(9.*x)+.027*cos(23.*x)+.014*sin(93.*x);
    let behind = .5+.5*sign(uv.y-ridge);
    let sky = mix(vec3f(.957,.527,.273),vec3f(.194,.524,.759),smoothstep(.134,.523,uv.y));
    let valley = mix(vec3f(.02,.076,.129),vec3f(.117,.274,.451),smoothstep(.0,.313,uv.y));
    var c = mix(valley,sky,behind*.65);
    let seat = fract(uv.x*3.+.394)-.5;
    let head = length(vec2f(seat*.333,uv.y-.148-.041*cos(uv.x*12.)));
    let coat = length(vec2f(seat*.312,uv.y-.031));
    if(min(head-.052,coat-.084)<0.) { c *= .313; }
    let strip = fract((x-uv.y*.43)*2.5);
    c += vec3f(.662,.89,1.)*(.229*(1.-smoothstep(.07,.093,abs(strip-.45)))+.26*exp(-93.*abs(strip-.614)));
    let shade = smoothstep(.0,.047,.51-uv.y);
    return c*(.61+.39*shade)+vec3f(1.,.534,.187)*.4*exp(-18.*abs(.437-uv.y));
  }

  @fragment fn fragment(v: Surface) -> @location(0) vec4f {
    let p = v.local.xyz;
    var c = enamel(v,normalize(vec3f(.641,.63,.637)));
    if(v.local.w==f32(0x295a7e)){ c = glazing(v); }
    if(v.local.w==f32(0xffbd66)){ c = vec3f(1.63,1.26,.734); }
    if(v.world.w==0.) {
      let lamp = length(vec3f(abs(p.x)-.418,p.y+1.414,p.z-.41));
      c += vec3f(1.,.589,.12)*1.41*exp(-17.*lamp);
      let badge = abs(p.xy+vec2f(0.,1.402));
      if(p.z>.37 && max(badge.x,badge.y)<.064 && min(badge.x,badge.y)<.019) { c = vec3f(1.,.917,.72); }
      let vent = max(abs(p.y+1.41)-.059,abs(p.z)-.236);
      if(abs(p.x)>.543 && vent<.0) { c *= .39+.61*step(.37,fract(p.z*31.)); }
    }
    return pigment(c+.583*flakes(v.clip.xy,13.,1.67));
  }
`
