export const projection = /* wgsl */ `
  fn scale() -> f32 { return min(.038,.033*u.size.x/u.size.y); }
  fn project(v: vec3f) -> vec4f {
    let turn = .3+u.knobs.w*.91+.19*(u.knobs.x-.5)+.078*sin(u.time*.42)+u.look.x*.25;
    let tilt = .626+.064*u.look.y+.042*cos(u.time*.23);
    let x = dot(v.xz,vec2f(cos(turn),-sin(turn)));
    let z = dot(v.xz,vec2f(sin(turn),cos(turn)));
    let y = v.y*cos(tilt)-z*sin(tilt);
    let depth = z*cos(tilt)+v.y*sin(tilt);
    let p = vec2f(x,y)*scale()+vec2f(0.,.005);
    return vec4f(p*vec2f(2.*u.size.y/u.size.x,2.),.52-.026*depth,1.);
  }

  fn sweep() -> f32 { return 5.63*(u.knobs.x-.46)+.55*sin(.83*u.time); }
`

export const stone = /* wgsl */ `
  @group(0) @binding(1) var plan: texture_2d<f32>;
  struct Brick {
    @builtin(position) clip: vec4f, @location(0) p: vec3f, @location(1) n: vec3f,
    @location(2) data: vec4f, @location(3) uv: vec2f, @location(4) shade: f32,
  }

  @vertex fn mesh(@builtin(vertex_index) i: u32, @builtin(instance_index) id: u32) -> Brick {
    let side = textureDimensions(plan,0).x;
    let cell = vec2i(vec2u(id%side,id/side));
    let info = textureLoad(plan,cell,0);
    let center = vec2f(cell)-floor(f32(side)*.5);
    let face = i/6u;
    let n = array<vec3f,5>(vec3f(0,1,0),vec3f(-1,0,0),vec3f(1,0,0),vec3f(0,0,-1),vec3f(0,0,1))[face];
    let uv = array<vec2f,6>(vec2f(-1,-1),vec2f(1,-1),vec2f(1,1),vec2f(-1,-1),vec2f(1,1),vec2f(-1,1))[i%6u];
    let shade = hash(center+12.47);
    let floorY = -1.9-2.8*shade-3.*max(0.,1.-length(center)*.1);
    let height = mix(floorY,info.x,uv.y*.5+.5);
    let xz = center+.5*select(n.xz+uv.x*n.zx,uv,face==0u);
    let p = vec3f(xz.x,select(height,info.x,face==0u),xz.y);
    return Brick(select(vec4f(2.,2.,1.,1.),project(p),info.x>=0.),p,n,info,uv,shade);
  }

  @fragment fn fragment(b: Brick) -> @location(0) vec4f {
    let p = b.p;
    let top = b.n.y>.5;
    let rim = select(abs(b.uv.x),max(abs(b.uv.x),abs(b.uv.y)),top);
    let cut = smoothstep(.76,.99,rim);
    let y = b.data.r-p.y;
    let fac = dot(b.n,vec3f(.67,.85,-.18));
    let sand = .8+.3*b.shade+.05*hash(floor((p.xz+p.y)*6.24));
    let basalt = mix(vec3f(.035,.049,.114),vec3f(.182,.398,.459),.24+fac*.52);
    let gold = vec3f(1.,.571,.16);
    let mint = vec3f(.055,.809,.881);
    let range = length(p.xz);
    let facing = dot(p.xz,vec2f(sin(sweep()),cos(sweep())))/max(.001,range);
    let ray = b.data.b*pow(max(0.,facing),11.);
    let pulse = .85+.15*sin(range*2.-u.time*3.);
    var c = basalt*sand*(1.-cut*.35);
    let border = smoothstep(.73,.98,rim);
    if (b.data.r<.1) {
      c *= .38;
      let channel = smoothstep(.65,1.,rim)+.28;
      c += mint*(.05+.52*b.data.g*pulse)*channel;
      c += mint*.4*exp(-5.*abs(fract(.42*range-.34*u.time)-.5))*b.data.g;
    } else {
      let inlay = select(smoothstep(.78,1.,cos(y*9.4))*.68,border,top);
      c += (.27+.43*b.data.g)*gold*inlay;
      c += .34*mint*exp(-3.*abs(p.y))*b.data.g;
      if (b.data.r>2.) {
        let beacon = select(step(y,.58)*step(.32,abs(b.uv.x)),1.,top);
        c += gold*(.31+.85*b.data.a)*beacon;
        c += gold*b.data.a*(exp(-1.5*y)+.9*step(abs(b.uv.x),.085));
        c += vec3f(1.,.86,.53)*b.data.a*step(y,.14);
      }
    }
    c += b.data.b*(.14+ray*1.2)*gold*exp(-.08*range);
    c += gold*.72*exp(-.84*range);
    if (p.y<-.12) {
      c = c*.67*exp(.32*p.y)+vec3f(.006,.029,.068);
      let arches = abs(abs(b.uv.x)-.55)-.21*cos(2.87*p.y);
      c += gold*.31*exp(-7.*abs(arches))*exp(.27*p.y);
      c += mint*(.3+b.shade)*step(.78,b.shade)*(1.-smoothstep(.04,.22,abs(b.uv.x)));
      c += gold*(1.-smoothstep(.025,.095,abs(p.y+.44)));
    }
    return finish(c,b.clip.xy);
  }
`
