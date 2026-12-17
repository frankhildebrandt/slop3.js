import { skyNoiseWgsl } from 'slop3.js/webgpu/sky-veils'
import { instrument } from './surface.js'

export const view = skyNoiseWgsl + instrument + /* wgsl */ `
  fn motes(p: vec2f, size: f32) -> vec3f {
    let at = p*size+vec2f(sin(u.time*.3),-.37*u.time);
    let seed = hash(floor(at));
    let r = length(fract(at)-.5+.24*cos(vec2f(41.,73.)*seed));
    let light = .08*exp(-r*5.)+.72*exp(-r*37.);
    return vec3f(1.,.817,.479)*light*smoothstep(.76,.94,seed);
  }

  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = screen(pixel.xy);
    let ear = motion.data[0];
    let room = p+u.look*.025;
    let haze = skyCloud(room*vec2f(4.,2.)+vec2f(.06*u.time,0.),1.);
    let side = saturate(.5+room.x*1.35+.23*ear.y);
    let sky = mix(vec3f(.271,.094,.28),vec3f(.023,.331,.393),side);
    let halo = length(room-vec2f(ear.y*.15,.029));
    var c = vec3f(.018,.021,.063)+sky*(.247+1.57*haze)*exp(-1.78*halo);
    let flare = atan2(room.x,.743-room.y);
    let beams = skyNoise(vec2f(17.*flare+.31*u.time,1.))+.4*skyNoise(vec2f(69.*flare,5.));
    c += vec3f(.257,.493,.652)*beams*(.42+.63*haze)*smoothstep(-.215,.73,room.y);
    let r = length(room*vec2f(.81,1.)-vec2f(ear.y*.11,.05));
    let pulse = saturate(cos(r*(21.+.085*ear.z)-u.time*1.99));
    c += sky*pow(pulse,38.)*ear.x*.337*exp(-r);
    c += motes(room,12.)+motes(room,29.);
    let uv = p/scale()+vec2f(0.,.505);
    let floorY = uv.y+.936-tan(angle())*uv.x*sin(pitch());
    let grain = skyCloud(p*vec2f(33.,234.),0.)-.5;
    let floorMask = smoothstep(-.27,.14,-floorY);
    let contact = exp(-8.*abs(floorY))*(1.-smoothstep(2.1,2.63,abs(uv.x)));
    c *= (1.-.86*contact)*(1.-floorMask*(.41+grain*.31));
    for(var i=1;i<=9;i++){
      let sample = motion.data[i];
      let x = f32(i)-5.;
      let dx = uv.x-x*.461*cos(angle());
      let y = uv.y+x*.461*sin(angle())*sin(pitch());
      let tint = mix(vec3f(1.,.141,.267),vec3f(.159,.773,1.),smoothstep(-3.,2.,x));
      let dye = mix(tint,vec3f(.592,.192,1.),smoothstep(2.,4.,x));
      let h = stopHeight(x);
      let tube = exp(-4.8*abs(dx)-3.4*max(0.,abs(y-.5*h)-h*.5));
      let above = vec2f(dx,y-h-.293-.215*sample.y);
      let spark = exp(-length(above)*9.1);
      let sheen = exp(-5.3*abs(dx+grain*.39)+min(floorY,0.)*1.36);
      let sweep = exp(-39.*abs(y+.622)-1.96*abs(dx));
      let energy = .33+sample.y*.81;
      c += dye*energy*(.461*tube+.96*spark+.47*sweep+.62*sheen*floorMask*(1.+grain));
    }
    return pigment(c);
  }
`
