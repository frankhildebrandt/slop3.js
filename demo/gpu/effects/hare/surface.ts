import { skyNoiseWgsl } from 'slop3.js/webgpu/sky-veils'
import { pond } from './pond.js'

export const surface = skyNoiseWgsl + pond + /* wgsl */ `
  @vertex fn mesh(@builtin(vertex_index) i: u32) -> Surface {
    let v = corner(2u*i);
    let f = corner(2u*i+1u);
    let a = motion.data[0];
    let b = motion.data[1];
    var p = v.xyz;
    var n = f.xyz;
    if(f.w>3.5) {
      p += motion.data[i32(f.w)-2].xyz;
      p.y = max(p.y,waterLine);
    } else {
      let pitch = .241*b.y*cos(3.14159*a.w);
      if(f.w==1.) {p.x-=max(p.y-.771,0.)*.63*b.y;}
      if(f.w==2.) {p.x-=b.y*.144;}
      if(f.w==3.) {p.x+=b.y*.227;}
      p = yaw(roll(p,pitch),.342*b.x+.37)*.93+a.xyz;
      n = yaw(roll(n,pitch),.342*b.x+.37);
    }
    return Surface(clip(project(p),orbit(p).z),v,orbit(n),vec4f(p,f.w));
  }

  @fragment fn fragment(v: Surface) -> @location(0) vec4f {
    let n = normalize(v.normal);
    let p = v.world.xyz;
    let sun = normalize(vec3f(-.651,.814,.238));
    let light = saturate(dot(n,sun));
    let color = rgb(v.local.w);
    let noise = skyCloud((v.local.xy+.489*v.local.z)*vec2f(61.,28.),0.)-.5;
    var c = color*(vec3f(.571,.496,.538)+vec3f(.651,.71,.421)*light);
    if(v.world.w<3.5) {
      let fluff = hash(floor(v.local.xy*vec2f(342.,657.)))-.5;
      c += color*(.137+.115*noise+.062*fluff);
      c += vec3f(.947,.734,.288)*(.247*edge(n)+.266*pow(saturate(n.y-n.x-.42),3.));
      if(v.local.w==f32(0x302039)) {
        c = color*.63+vec3f(.239,.139,.174)*saturate(-n.y)+pow(saturate(dot(n,normalize(sun+vec3f(0.,0.,1.)))),27.);
      }
    } else {
      let delta = p-motion.data[0].xyz;
      let shadow = exp(-8.1*dot(delta.xz,delta.xz)-2.15*abs(delta.y));
      let wet = smoothstep(waterLine,waterLine+.17,p.y);
      c = c*(.816+.184*wet)*(.99+.64*noise);
      c += vec3f(.014,.243,.218)*(1.-wet)+vec3f(.116,.18,.061)*saturate(n.y);
      c *= 1.-.634*shadow;
    }
    return pigment(c);
  }
`
