import { caustics } from '../../../../examples/webgpu-caustics.js'

export const surface = [...caustics, /* wgsl */ `
  fn spin(p: vec3f) -> vec3f {
    return tilt(yaw(p,-.167+u.look.x*.29),.158-.128*u.look.y);
  }

  fn level(i: i32) -> f32 {
    if(i<0 || i>=117) { return 0.; }
    return motion.data[1+i/4][i%4];
  }

  @vertex fn mesh(@builtin(vertex_index) i: u32) -> Surface {
    let v = corner(2u*i);
    let f = corner(2u*i+1u);
    let m = motion.data[0];
    var p = v.xyz;
    var n = f.xyz;
    if(f.w>0.){
      let idx = i32(f.w)-1;
      let h = level(idx);
      let base = (f32(idx/13)-4.5)*.33;
      p.y = base+(p.y-base+.165)*h;
      if(h==0.) { p=vec3f(0.); }
    } else if (f.w== -1.) {
      p.y = min(1.412,p.y+m.x*.33);
    } else if (f.w== -2.) {
      p.y = max(-1.472,p.y+m.z*.33);
    } else if (f.w== -3.) {
      p = roll(p,-m.x*1.52)+vec3f(0.,.728,0.);
      n = roll(n,-m.x*1.52);
    } else if (f.w< -3.) {
      let x = select(1.19,-1.19,f.w== -4.);
      let angle = select(1.57-m.x*.63,1.37-(m.y-4.3)*.84,x<0.);
      let pivot = vec3f(x,1.501,0.);
      p = roll(p-pivot,angle)+pivot;
      n = roll(n,angle);
    }
    let q = spin(p);
    let k = min(.218,.186*u.size.x/u.size.y);
    return Surface(clip(q.xy*k,q.z),v,spin(n),vec4f(p,f.w));
  }

  fn bubbles(p: vec2f) -> f32 {
    let at = p*vec2f(5.,3.8)-vec2f(0.,2.4*u.time);
    let seed = hash(floor(at));
    let offset = .168*sin(3.35*u.time+15.*seed);
    let bubble = fract(at)-.5-vec2f(offset,seed*.45);
    let r = length(bubble);
    let ring = 1.-smoothstep(.0,.026,abs(r-.091*seed));
    return step(.67,seed)*ring*(.28+3.4*bubble.y);
  }

  @fragment fn fragment(v: Surface) -> @location(0) vec4f {
    let p = v.world.xyz;
    let n = normalize(v.normal);
    let brass = v.local.w==f32(0xffca71) || v.local.w==f32(0xc36a3c);
    var c = select(enamel(v,normalize(vec3f(-.344,.761,.472))),alloy(v),brass);
    let deep = vec3f(.017,.153,.351);
    let shallows = vec3f(.037,.812,.798);
    let water = mix(deep,shallows,smoothstep(-1.6,.69,p.y));
    let light = poolLight(water,vec3f(3.7*p.x,3.*p.y+1.,4.7*p.y),vec3f(0.,.78,0.),1.516,u.time);
    if(v.world.w>0.) {
      let i = i32(v.world.w)-1;
      let surfaceY = (f32(i/13)-4.5+level(i))*.33;
      let top = select(.0,1.,level(i+13)==0.);
      let cap = top*exp(-19.*abs(surfaceY-p.y));
      let grid = abs(fract(p.xy/.33)-.5);
      let line = 1.-smoothstep(.0,.038,min(grid.x,grid.y));
      let beam = sin(p.x*7.+p.y*2.+u.time*.75)+sin(p.x*15.+u.time*.48);
      let edge = exp(-12.*abs(2.121-abs(p.x)));
      let gleam = abs(p.x-.373*p.y+.57);
      c = light+.065*beam+line*motion.data[0].w*.283;
      c += vec3f(.467,.92,.986)*(cap*.637+.236*edge+.332*saturate(n.y)+.209*exp(-4.*gleam));
      c += bubbles(p.xy)*.414+.289*exp(-62.*abs(gleam-.23));
    } else if (v.world.w== -2. && v.local.w==f32(0x224055)) {
      c += .27*step(.82,fract(p.y*11.));
    }
    return pigment(c);
  }
`].join('\n')
