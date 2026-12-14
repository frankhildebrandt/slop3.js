export const enamel = /* wgsl */ `
  struct Vertex {
    @builtin(position) clip: vec4f,
    @location(0) point: vec3f,
    @location(1) local: vec3f,
    @location(2) @interpolate(flat) paint: u32,
  }
  fn turn(p: vec2f, a: f32) -> vec2f {
    return cos(a)*p+sin(a)*vec2f(-p.y,p.x);
  }
  @vertex fn mesh(@builtin(vertex_index) i: u32) -> Vertex {
    let v = corner(i);
    let code = u32(v.w);
    var p = v.xyz;
    if (code>=10u) {
      let center = vec2f(-.58,select(1.,-1.,code==11u));
      let angle = (2.2+10.*u.knobs.z)*u.time*sign(center.y);
      p = vec3f(p.x,turn(p.yz-center,angle)+center);
    }
    if (code==2u || code==4u || (code==1u && p.y < -.89)) {
      let h = min(0.,p.y+.895);
      p.y += (.9*u.knobs.y-.29)*h;
    }
    let yaw = 1.91*(u.knobs.x-.43)+.17*sin(.546*u.time)+.38*u.look.x;
    let q = turn(p.xz,yaw);
    let yz = turn(vec2f(p.y,q.y),.118+.12*u.look.y+.085*sin(.72*u.time));
    let xy = turn(vec2f(q.x,yz.x),.035+.041*sin(u.time+.55*u.travel));
    let size = min(.257,.201*u.size.x/u.size.y);
    let screenPoint = size*xy+vec2f(.018*sin(.68*u.time),.055+.019*cos(u.time));
    let clip = vec4f(2.*screenPoint*vec2f(u.size.y/u.size.x,1.),.5-.184*yz.y,1.);
    return Vertex(clip,vec3f(xy,yz.y),v.xyz,code);
  }

  // An explicit footprint keeps the seams aligned when an odd canvas height flips derivative pairs.
  fn line(d: f32, r: f32, aa: f32) -> f32 {
    return 1.-smoothstep(r-aa,r+aa,abs(d));
  }

  @fragment fn fragment(s: Vertex) -> @location(0) vec4f {
    let p = s.local;
    let normal = normalize(cross(dpdx(s.point),dpdy(s.point)));
    let n = normal * select(-1.,1.,normal.z>0.);
    let aa = .49 / (min(.257*u.size.y,.201*u.size.x) * max(.38,n.z));
    let sun = max(0.,dot(n,normalize(vec3f(-.58,.78,.17))));
    let rim = pow(1.-abs(n.z),2.6);
    let flare = pow(max(0.,dot(n,normalize(vec3f(-.46,.61,.71)))),24.);
    let gold = vec3f(1.38,.78,.235)*(.42+.54*sun+.22*n.y+.43*rim)+.67*flare;
    let blue = vec3f(.024,.215,.248)+vec3f(.021,.631,.584)*(.197+.52*sun+.53*rim);
    var c = gold;
    if (s.paint==0u) {
      let theta = atan2(p.y,p.z);
      let gores = theta*5.729578;
      let rib = abs(fract(gores)-.5);
      let seam = line(rib,.042,7.3*aa);
      let panels = fract(p.x*3.8+.5);
      let sash = .059+.12*cos(2.83*p.x);
      let broad = line(p.y-sash,.116,aa);
      let thread = line(abs(p.y-sash)-.128,.012,aa);
      c = blue + vec3f(.033,.079,.076)*rib;
      c = mix(c,vec3f(1.08,.862,.538)*(.56+.46*sun+.153*n.y),broad);
      c = mix(c,gold,max(thread,.61*seam));
      c = mix(c,gold,max(line(panels-.5,.025,3.8*aa),line(abs(p.x-.12)-1.529,.042,aa)));
      c = mix(c,gold,step(1.86,abs(p.x-.11)));
      let emblem = vec2f(p.x-.172,p.y-.12);
      let a = atan2(emblem.y,emblem.x);
      let d = length(emblem);
      let star = .137+.151*pow(abs(cos(4.*a)),7.);
      c = mix(c,gold,max(line(d-.358,.02,aa),line(d-.31,.011,aa)));
      c = mix(c,vec3f(.029,.106,.166),1.-smoothstep(.283,.29,d));
      c = mix(c,gold,1.-smoothstep(star,star+.009,d));
      c = mix(c,vec3f(.94,1.3,1.2),line(d,.076,aa));
      c += .22*flare + .136*rim;
    }
    if (s.paint==2u) {
      let frames = line(fract(6.18*p.x)-.5,.064,6.18*aa);
      c = mix(vec3f(1.58,1.07,.37)+.236*sin(41.*p.x),vec3f(.12,.068,.081),frames);
    }
    if (s.paint==3u) { c = mix(blue,gold,line(abs(p.x+.28)-.214,.046,aa)); }
    if (s.paint==4u) { c = gold*(.72+.24*sin(39.*p.x)); }
    if (s.paint==5u) {
      let edge = max(abs(p.y),abs(p.z));
      c = mix(blue,gold,max(line(edge-.745,.039,aa),line(edge-.852,.013,aa)));
    }
    if (s.paint>=10u) { c = mix(vec3f(.158,.043,.054),gold,step(.29,length(p.yz-vec2f(-.58,sign(p.z))))); }
    c += vec3f(1.,.658,.28)*rim*(.37+.42*sun);
    return finish(c,s.clip.xy);
  }
`
