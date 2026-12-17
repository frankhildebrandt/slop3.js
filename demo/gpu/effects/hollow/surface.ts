import { skyNoiseWgsl } from 'slop3.js/webgpu/sky-veils'
import { cut } from '../gemstone.js'

export const surface = skyNoiseWgsl + cut + /* wgsl */ `
  @vertex fn mesh(@builtin(vertex_index) i: u32) -> Surface {
    let v = corner(2u*i); let f = corner(2u*i+1u); let m = motion.data[0];
    var p = v.xyz;
    var n = f.xyz;
    let aspect = u.size.x/u.size.y;
    var size = min(.223,.187*aspect);
    if(f.w>12.){
      let sign = select(1.,-1.,f.w==15.);
      let a = sign*(.574*u.time+u.travel*2.23);
      let b = .359*sin(u.time)+.35;
      p = roll(tilt(yaw(p,a),b),-.45*sign);
      p.y += .156*sin(u.time*1.478);
      n = roll(tilt(yaw(n,a),b),-.45*sign);
      size = min(.231,.249*aspect);
    } else {
      let h = .762 + m.x*.417 + .072*sin(u.time+f.w);
      if(f.w>.5) {
        p.y = (p.y+1.54)*h-1.54;
        p.x *= .827+.322*m.x;
      }
      p.y = (p.y+1.547)*sqrt(.223/size)-.336/size;
    }
    let pan = .127*u.look.x+.065*sin(u.time*.321);
    let q = yaw(p,pan);
    return Surface(clip(q.xy*size,q.z),v,yaw(n,pan),vec4f(q,f.w));
  }

  fn amethyst(v: Surface) -> vec3f {
    let p = v.local.xyz;
    let n = normalize(v.normal);
    let r = reflect(vec3f(0.,0.,-1.),n);
    let base = rgb(v.local.w);
    let field = skyCloud(p.xy*vec2f(9.4,5.7)+p.z,1.);
    let side = dot(r,vec3f(.673,.191,.421));
    let seam = sin(34.*p.y+13.*p.x+field*3.1+7.*side);
    let stripe = smoothstep(.899,.923,seam);
    let lattice = pow(saturate(cos(9.*p.y-12.*p.z+u.time*.523)),13.);
    let point = pow(saturate(dot(r,normalize(vec3f(-.44,.828,.392)))),12.);
    let flecks = step(.989,hash(floor(p.xy*179.)))*.676;
    let fire = vec3f(.781,.949,1.)*(stripe*.146+lattice*.261+point+.73*edge(n)+flecks);
    let core = base*(.119+field*.826+.723*side+.442*n.y);
    return (core+fire)*(.581+.419*smoothstep(-1.41,.481,p.y))+.156*base;
  }

  @fragment fn fragment(v: Surface) -> @location(0) vec4f {
    let p = v.world.xyz;
    let q = screen(v.clip.xy);
    let n = normalize(v.normal);
    var c = amethyst(v);
    if(v.world.w==0.){
      let fleck = skyCloud(p.xy*vec2f(5.,17.)+p.z,1.);
      let edge = saturate((n.y+n.z*.45)*fleck);
      c = vec3f(.049,.031,.153)+vec3f(.414,.079,.651)*edge;
      let height = q.y+.392+.011*(fleck-.5)+.004*sin(q.x*75.+u.time*2.71);
      if(height<.0){ discard; }
      c += vec3f(.172,.582,.831)*exp(-height*57.);
    }
    if(v.world.w==13.) { c = gemstone(v,.51+.167*sin(1.364*u.time)); }
    if(v.world.w>13.) { c = rgb(v.local.w)*1.417; }
    return pigment(c);
  }
`
