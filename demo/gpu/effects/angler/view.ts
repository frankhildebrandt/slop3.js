import { skyNoiseWgsl } from 'slop3.js/webgpu/sky-veils'
import { aim } from './aim.js'

export const view = skyNoiseWgsl + aim + /* wgsl */ `
  fn spores(p: vec2f, size: f32, drift: f32) -> vec3f {
    let pos = p*size-vec2f(.271*sin(.63*u.time+p.y),u.time*drift);
    let seed = hash(floor(pos));
    let q = fract(pos)-.5-.29*sin(seed*vec2f(174.39,411.7));
    let radius = .045+.06*seed;
    let r = length(q);
    let ring = .419*exp(-abs(r-radius)*123.);
    let spark = exp(-166.*length(q+radius*vec2f(.439,-.781)));
    let bubble = ring+.834*spark+.14*exp(-5.*r);
    let dust = .68*exp(-19.*r)+.927*(1.-smoothstep(.0,.043,r));
    return vec3f(.392,.87,1.)*step(.741,seed)*select(dust,bubble,size<17.);
  }

  fn fronds(p: vec2f, layer: f32, back: vec3f) -> vec3f {
    let field = p.x*(15.36-2.37*layer)-layer*4.76;
    let seed = hash(vec2f(floor(field),layer+2.35));
    let h = .074+.281*seed+.126*layer;
    let t = (p.y+.53)/h;
    let s = .086*sin(t*7.+.691*u.time+seed*3.)+.057*sin(t*15.+layer);
    let q = vec2f(fract(field)-.5-s,t);
    let branch = floor(q.y*8.);
    let r = hash(vec2f(branch,seed));
    let x = abs(q.x);
    let arm = x-(.301-.13*t)*(.44+.541*r);
    let y = fract(t*8.+.48*seed-1.742*x)-.5;
    let limb = max(abs(y)*.093-.029*(1.15-t),arm);
    let v = min(limb,x-.134*(1.05-t));
    let body = (1.-smoothstep(.0,.023,v))*step(t,1.);
    let edge = length(vec2f(arm,.142*y));
    let neon = exp(-19.*edge)*smoothstep(.12,.42,t)*(1.-smoothstep(.87,1.,t));
    let shade = mix(vec3f(.018,.021,.141),vec3f(.661,.123,.588),t*(.334+.53*r));
    let base = mix(back,shade,body);
    return base+mix(vec3f(.329,.202,.813),vec3f(.981,.128,.471),seed)*neon;
  }

  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = screen(pixel.xy);
    let q = p+u.look*.021;
    let height = saturate(q.y+.491);
    let drift = vec2f(u.time*.104,0.);
    let gobo = atan2(q.x-.19,.672-q.y);
    let a = skyNoise(vec2f(7.43*gobo,1.)+drift);
    let b = skyNoise(vec2f(31.*gobo,6.)+drift)+.51*skyNoise(vec2f(63.*gobo,5.)-drift);
    let sun = exp(-3.74*length(q-vec2f(.19,.531)));
    var c = mix(vec3f(.007,.009,.093),vec3f(.024,.394,.477),height*height);
    c += vec3f(.115,.744,.668)*(.316*a+.313*b+.487*sun)*sun;
    let dist = length(p-(lure().xy-origin())*fishScale());
    let light = exp(-dist*(29.-21.*motion.data[0].z));
    c += vec3f(.193,.961,.741)*(light+.711*exp(-dist*26.));
    let i = i32(motion.data[0].y)+2;
    if(i>1){
      let point = (motion.data[i].xy-origin())*fishScale();
      c += vec3f(.833,.398,.081)*exp(-29.*length(p-point));
    }
    let ledge = .145*skyCloud(q*vec2f(7.,2.),1.)+.483*abs(q.x);
    let fog = smoothstep(-.063,.078,q.y+.437-ledge);
    c = mix(vec3f(.022,.026,.153),c,.342+.658*fog);
    c += spores(q,11.3,.341)+spores(q,24.7,.241)+spores(q,51.2,.152)*.619;
    let floor = -.509+.103*ledge;
    if(q.y<.081) {
      let y = q.y+.192-.17*abs(q.x);
      c = fronds(vec2f(q.x,y),1.,c);
      c = fronds(vec2f(q.x+.059,y-.074),0.,c);
      c *= .717+.283*smoothstep(floor,floor+.26,q.y);
    }
    return pigment(c);
  }
`
