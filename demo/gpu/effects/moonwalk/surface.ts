import { skyNoiseWgsl } from 'slop3.js/webgpu/sky-veils'
import { camera } from './camera.js'
import { planet } from './planet.js'

export const surface = skyNoiseWgsl + camera + planet + /* wgsl */ `
  @vertex fn mesh(@builtin(vertex_index) i: u32) -> Surface {
    let v = corner(2u*i); let f = corner(2u*i+1u);
    let pose = motion.data[i32(f.w)];
    let bob = motion.data[0].x;
    var p = v.xyz;
    var n = f.xyz;
    if(f.w==0.){ p.y+=bob; }
    else if(f.w<6.5){
      p = tilt(p,pose.w)+pose.xyz;
      n = tilt(n,pose.w);
    } else {
      if(f.w==11.) { p.z+=p.x*.172*sin(p.x*7.+u.time*1.67); }
      p = roll(p,pose.w)+pose.xyz+vec3f(0.,bob,0.);
      n = roll(n,pose.w);
    }
    let q = spin(p);
    return Surface(clip(frame(q),q.z),v,spin(n),vec4f(q,f.w));
  }

  fn visor(n: vec3f) -> vec3f {
    let r = reflect(vec3f(0.,0.,-1.),n);
    let b = r.y+.166+.041*sin(13.*r.x)+.021*sin(27.*r.x);
    let sky = vec3f(.028,.057,.151)+vec3f(.282,.251,.437)*exp(-2.509*abs(b));
    let dust = mix(vec3f(.245,.062,.141),vec3f(1.124,.422,.157),exp(-3.384*abs(b)));
    var c = mix(dust,sky,smoothstep(-.014,.016,b));
    c += vec3f(1.,.693,.419)*.816*exp(-29.*abs(b));
    c = giant((r.xy-vec2f(-.262,.361))/.234,c);
    c += vec3f(.381,.497,.846)*smoothstep(.896,.97,r.y);
    c += vec3f(.933,.728,.532)*pow(saturate(dot(r,normalize(vec3f(-.643,.597,.331)))),44.);
    return c+edge(n)*vec3f(.679,.418,.214);
  }

  @fragment fn fragment(v: Surface) -> @location(0) vec4f {
    let n = normalize(v.normal);
    let p = v.local.xyz;
    let id = v.local.w;
    var c = enamel(v,normalize(vec3f(-.773,.459,.386)));
    if(id==f32(0x182043)) { c = visor(n); }
    if(id==f32(0xff5923)){
      c += vec3f(.337,.091,.022);
      if(v.world.w==11.) {
        let q = p.xy-vec2f(.266,1.411);
        let ring = 1.-smoothstep(.009,.014,abs(length(q)-.087));
        let star = step(abs(q.y),.016-.264*abs(q.x))+step(abs(q.x),.014-.276*abs(q.y));
        c *= .782+.207*sin(7.*p.x+1.67*u.time);
        c = mix(c,vec3f(1.177,.963,.61),saturate(star+ring));
      }
    }
    if(id==f32(0x35deff)) { c = vec3f(.289,1.04,1.33); }
    if(id==f32(0xfff4e3)){
      let weave = hash(floor(vec2f(p.x+p.z,p.y)*681.));
      c *= vec3f(.916,.933,.992)*(.96+.069*weave);
      c += vec3f(.373,.173,.124)*edge(n);
    }
    return pigment(c);
  }
`
