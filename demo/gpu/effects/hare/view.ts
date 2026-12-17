import { skyNoiseWgsl } from 'slop3.js/webgpu/sky-veils'
import { glade } from './glade.js'
import { pond } from './pond.js'

export const view = skyNoiseWgsl + pond + glade + /* wgsl */ `
  fn pool(p: vec2f, bank: f32) -> vec3f {
    let surface = p*vec2f(8.,76.)+vec2f(u.time*.174,u.time*.42);
    let waves = skyCloud(surface,1.)-.5;
    let light = opening().x;
    let sun = exp(-7.*abs(p.x-light+.31*waves));
    let reeds = skyCloud(vec2f(p.x*7.+waves*.314,p.y*3.),0.);
    let deep = vec3f(.022,.137,.205);
    let shallow = vec3f(.175,.664,.548);
    var c = mix(deep,shallow,saturate(.557+bank*.984+reeds*.52));
    c += vec3f(.519,.813,.621)*waves+sun*vec3f(.532,.311,.089)*(1.32+waves);
    c += vec3f(1.,.937,.591)*smoothstep(.147,.308,waves)*(.31+sun*1.126);
    for(var i=0;i<5;i++){
      let a = motion.data[2+i].xyz;
      let center = project(vec3f(a.x,waterLine,a.z));
      let uv = (p-center)/viewScale();
      let r = length(vec2f(uv.x,uv.y/sin(elevation())))+.097*waves;
      let ring = .616+.063*sin(u.time*1.871+2.146*f32(i));
      c *= .43+.57*smoothstep(.41,.961,r);
      c += vec3f(.483,.812,.654)*(.614*exp(-42.*abs(r-ring))+.329*exp(-72.*abs(r-ring-.117)));
    }
    return c;
  }

  fn blades(p: vec2f, size: f32, base: vec3f) -> vec3f {
    let id = floor(p.x*size);
    let seed = hash(vec2f(id,size));
    let length = (.041+.133*seed)*smoothstep(.139,.58,abs(p.x)*u.size.y/u.size.x);
    let h = saturate((p.y+.506)/max(length,.001));
    let bend = h*h*(.72*sin(id*4.6)+.14*sin(u.time*1.2));
    let leaf = abs(fract(p.x*size)-.5+bend);
    let weight = 1.-smoothstep(.251*(1.-h),.389*(1.-h)+.01,leaf);
    let color = mix(vec3f(.017,.087,.13),vec3f(.347,.606,.059),saturate(seed*h));
    return mix(base,color,weight*(1.-smoothstep(.89,1.,h)));
  }

  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = screen(pixel.xy);
    let sky = p+u.look*.021+vec2f(.048*motion.data[0].x,0.);
    let shoreline = -.091+.058*(skyNoise(vec2f(sky.x*8.,18.))-.5);
    let bank = p.y-shoreline;
    var c = woodland(sky);
    if(bank<.019) { c = mix(pool(p,bank),c,smoothstep(-.024,.019,bank)); }
    c += pollen(sky,12.,1.)+pollen(sky,22.,.7);
    if(p.y<-.306) {
      c = blades(p,78.,c);
      c = blades(p,48.,c);
    }
    return pigment(c);
  }
`
