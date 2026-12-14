export const mount = /* wgsl */ `
  fn anchor() -> vec2f {
    return vec2f(.022*sin(u.time*1.51)+.024*u.look.x,.014+.009*sin(.72*u.time+2.*u.travel));
  }

  fn scale() -> f32 { return min(1.06,1.6*u.size.x/u.size.y); }
`

export const brass = /* wgsl */ `
  struct Surface {
    @builtin(position) clip: vec4f,
    @location(0) p: vec3f,
    @location(1) pattern: vec2f,
    @location(2) @interpolate(flat) kind: u32,
  }

  @vertex fn mesh(@builtin(vertex_index) i: u32, @builtin(instance_index) panel: u32) -> Surface {
    let v = corner(i);
    let spin = (.5*u.time+4.17*u.knobs.x+.5*u.look.x);
    let a = .7853981634 * (f32(panel)-.5+.5*v.x) + spin;
    var r = v.z;
    if (v.w < 2.) {
      let thickness = select(.0,.012,v.w==0.);
      let bulge = (r+thickness-.153)*(.17+1.16*u.knobs.y);
      r = .153+bulge-thickness;
    } else if (v.w==2. && abs(v.y)>3.67) {
      r += .005*cos(6.283*v.x)*(1.-smoothstep(3.63,4.45,abs(v.y)));
    }
    r *= .684+.53*u.knobs.z;
    let p = vec3f(r*sin(a),v.y*.073,r*cos(a));
    let point = anchor() + vec2f(p.x,p.y+(.062*u.look.y-.053)*p.z)*scale();
    return Surface(vec4f(2.*point*vec2f(u.size.y/u.size.x,1.),.54-p.z,1.),p,v.xy,u32(v.w));
  }

  fn line(x: f32, w: f32) -> f32 {
    let blur = max(.005,10./(u.size.y*scale()));
    return 1.-smoothstep(w-blur,w+blur,abs(x));
  }

  fn star(q: vec2f) -> f32 {
    let p = abs(q);
    return min(max(p.x,p.y),.707107*(p.x+p.y));
  }

  fn metal(p: vec3f, n: vec3f) -> vec3f {
    let light = normalize(vec3f(.75*sin(u.time),.74,.93));
    let r = reflect(vec3f(.0,.0,-1.),n);
    let bands = smoothstep(.51,.9,cos(6.*r.x+2.8*r.y))*.56 + .38*step(.46,r.y);
    let rough = hash(floor(p.xy*510.))*.081;
    let tint = vec3f(1.,.568,.136);
    let shine = pow(max(0.,dot(r,light)),12.);
    let edge = pow(1.-abs(n.z),3.);
    return vec3f(.33,.094,.027) + tint*(.21+bands+.156*dot(light,n)+rough)
      + vec3f(1.,.789,.471)*(1.16*shine+.497*edge);
  }

  @fragment fn fragment(v: Surface) -> @location(0) vec4f {
    let p = v.p;
    let q = abs(v.pattern);
    let face = normalize(cross(dpdx(p),dpdy(p)));
    let n = face*select(-1.,1.,face.z>=0.);
    let heat = .33+u.knobs.w*(.97+.083*sin(4.1*u.time)+.045*sin(10.3*u.time));
    let gilded = metal(p,n);
    let enamel = vec3f(.022,.202,.223) * (.62+.73*max(0.,n.z)) + .17*gilded;
    var color = gilded;
    if (v.kind<=1u) {
      let d1 = star(q)-.51;
      let d2 = star(vec2f(q.x,q.y-1.76))-.368;
      let rim = min(abs(d1),abs(d2));
      let border = min(abs(q.x-.922),abs(q.y-2.854));
      let ribs = max(line(border,.047),max(line(q.y-1.04,.038),line(q.y-2.61,.037)));
      let scroll = line(fract((q.y+.52*q.x)*4.)-.5,.06);
      let engraving = max(line(rim-.056,.047),line(rim-.142,.013));
      let edge = max(engraving,max(ribs,step(.968,q.x)));
      color = mix(enamel*(.86+.14*scroll),gilded,edge);
      color += vec3f(1.,.38,.094)*heat*(.31*exp(-6.45*rim)+.044);
      if (v.kind==0u) {
        let flame = .6 + .45*exp(-3.2*length(p.xy)) + .13*cos(q.y*4.) + hash(floor(q*78.))*.056;
        color = vec3f(1.91,.745,.151)*heat*flame;
        color += vec3f(.155,.23,.41)*max(0.,1.-2.87*q.x)*heat;
      }
    } else if (v.kind==3u) {
      color = mix(gilded*.53,vec3f(1.,.59,.136)*heat,line(fract(q.x*6.)-.5,.164));
    } else if (v.kind==4u) {
      color = mix(enamel,gilded,line(q.y-3.402,.013));
    } else if (v.kind==5u) {
      color = vec3f(.02,.74,.78)*(.46+.52*gilded.r) + .23*gilded;
    }
    return finish(color,v.clip.xy);
  }
`
