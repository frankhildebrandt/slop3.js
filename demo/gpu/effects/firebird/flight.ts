export const flight = /* wgsl */ `
  struct Plume {
    @builtin(position) clip: vec4f,
    @location(0) point: vec3f,
    @location(1) local: vec3f,
    @location(2) @interpolate(flat) code: u32,
  }
  fn spin(q: vec2f, a: f32) -> vec2f {
    return q*cos(a)+vec2f(-q.y,q.x)*sin(a);
  }

  @vertex fn mesh(@builtin(vertex_index) i: u32) -> Plume {
    let v = corner(i);
    let joint = u32(v.w)/16u;
    let t = u.time;
    let wind = u.knobs.x;
    var p = v.xyz;
    if (joint==2u) {
      let side = sign(p.x);
      let span = abs(p.x);
      let pivot = vec2f(side*.129,.374);
      let flap = sin(2.32*t-.79*span+3.*u.travel);
      let angle = .114*flap+.62*(wind-.7);
      let swept = spin(p.xy-pivot,side*angle)+pivot;
      p = vec3f(swept.x*(.766+.287*wind),swept.y,p.z+.136*flap*span);
    }
    if (joint==1u) {
      p.x += .112*min(0.,p.y)*sin(2.96*p.y+1.74*t);
      p.z += .079*sin(3.3*p.y+t);
    }
    if (joint==3u) {
      p = vec3f(spin(p.xy-vec2f(-.03,.716),.072*sin(1.87*t))+vec2f(-.03,.716), p.z);
    }
    let xz = spin(p.xz,.233*u.look.x+.067*sin(.89*t));
    p = vec3f(xz.x,p.y,xz.y);
    let scale = min(.196,.164*u.size.x/u.size.y);
    let xy = p.xy*scale+vec2f(.016*u.look.x,.003+.016*sin(t*2.32));
    return Plume(vec4f(xy*vec2f(2.*u.size.y/u.size.x,2.),.5-.261*p.z,1.),p,v.xyz,u32(v.w));
  }

  @fragment fn fragment(s: Plume) -> @location(0) vec4f {
    let kind = s.code%16u;
    let p = s.local;
    let normal = normalize(cross(dpdx(s.point),dpdy(s.point)));
    let n = normal*sign(normal.z);
    let rim = pow(1.-abs(n.z),2.);
    let sun = clamp(.49+.51*dot(n,normalize(vec3f(.44,.813,.328))),0.,1.);
    let edge = length(vec2f(p.x,p.y-.25));
    let spark = .5+.5*sin(15.*edge+u.time*2.+p.z*12.);
    let heat = saturate(.41*sun+.18*rim+.086*spark+.32*smoothstep(.72,2.23,edge));
    let red = vec3f(.593,.017,.122);
    let amber = vec3f(1.18,.293,.031);
    let yellow = vec3f(1.347,.991,.279);
    var c = mix(red,amber,heat*.943);
    if(kind==0u){ c = mix(amber,yellow,heat); }
    if(kind==1u){ c = mix(red*.87,vec3f(1.23,.481,.045),heat); }
    if(kind==2u){ c = mix(vec3f(.362,.018,.161),vec3f(1.38,.199,.035),heat); }
    c += (.22*rim+.125*sun*sun)*vec3f(1.,.56,.12);
    c = mix(c,yellow, .84*smoothstep(1.85,2.49,edge));
    if(kind==3u){ c = mix(vec3f(.78,.22,.019),yellow,sun); }
    if(kind==4u){ c = vec3f(.136,.016,.094); }
    if(kind==5u){ c = vec3f(.838,1.43,1.16); }
    return finish(c,s.clip.xy);
  }
`
