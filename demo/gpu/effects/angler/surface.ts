import { caustics } from '../../../../examples/webgpu-caustics.js'
import { aim } from './aim.js'

export const surface = [aim, ...caustics, /* wgsl */ `
  @vertex fn mesh(@builtin(vertex_index) i: u32) -> Surface {
    let v = corner(2u*i); let f = corner(2u*i+1u);
    var p = v.xyz;
    var n = f.xyz;
    if(f.w<1.5){
      if(f.w>0.){
        let sweep = .536*sin(4.231*u.time);
        p.z += max(-.853-p.x,0.)*sweep;
        n = yaw(n,-.7*sweep);
      }
      p = swim(p)+motion.data[1].xyz;
      n = swim(n);
    } else if (f.w==11.) {
      let height = (motion.data[0].w-3.)*.1;
      p = vec3f(1.4+p.x*.732+.053*p.y*sin(u.time), (p.y-1.)*1.288+height, p.z-.636);
    } else {
      let pose = motion.data[i32(f.w)];
      let angle = .349*sin(5.*u.time+f.w);
      p = yaw(p,angle)+pose.xyz;
      n = yaw(n,angle);
    }
    return Surface(clip((p.xy-origin())*fishScale(),p.z),v,n,vec4f(p,f.w));
  }

  fn scales(p: vec3f) -> f32 {
    let cell = vec2f(10.21*p.x,13.116*p.y);
    let at = cell+vec2f(.5*floor(cell.y),0.);
    let uv = fract(at)-.5;
    let edge = length(vec2f(uv.x,uv.y*.76)+vec2f(.34,0.))-.544;
    let silver = exp(-14.*abs(edge))*.661+.194*hash(floor(at));
    return silver*(.143+.857*smoothstep(-.4,.375,p.y));
  }

  @fragment fn fragment(v: Surface) -> @location(0) vec4f {
    let n = normalize(v.normal);
    let p = v.local.xyz;
    let code = v.local.w;
    let m = motion.data[0];
    let toLure = lure()-v.world.xyz;
    let sheen = pow(saturate(dot(n,normalize(vec3f(.481,.554,1.)))),61.);
    let caustic = poolLight(vec3f(.063,.204,.283),p*3.68,n,1.44,u.time);
    var c = enamel(v,normalize(vec3f(.534,.753,.39)));
    if(v.world.w==11.) {
      c = mix(vec3f(.038,.041,.201),c,saturate(p.y));
      if(code==f32(0xffaf9f)) { c = vec3f(1.27,.438,.469); }
    } else if(v.world.w>1.5) {
      c *= .482+.536*motion.data[i32(v.world.w)].w;
      if(v.world.w==m.y+2.){c+=vec3f(.813,.639,.241);}
      c += .174*saturate(n.y);
    } else {
      if(code==f32(0x2961ba) || code==f32(0x639fde)) {
        let flecks = vec3f(.114,.591,.774)*scales(p);
        c = c*vec3f(.726,.838,1.081)+flecks+caustic*saturate(n.y);
        c += vec3f(.271,.012,.194)*smoothstep(-.067,.337,p.y);
      }
      if(code==f32(0x27aab4)) {
        let rays = .5+.5*sin(p.y*94.+p.x*16.);
        c = vec3f(.022,.423,.614)+vec3f(.224,.493,.213)*rays;
      }
      if(code==f32(0x1e0a32)) { c = vec3f(.118,.027,.136)+.134*edge(n); }
      if(code==f32(0x0b1638)) {
        c = vec3f(.017,.029,.121)+vec3f(.122,.382,.439)*saturate(-n.y)+.448*sheen;
      }
      let light = exp(-length(toLure)*1.62)*saturate(dot(n,normalize(toLure)));
      c += vec3f(.021,1.,.693)*(light*1.49+.264*edge(n)+.422*sheen);
      if(code==f32(0x96ffff)){ c = vec3f(.252,.987,.923)+.83*max(n.z,0.); }
    }
    return pigment(c);
  }
`].join('\n')
