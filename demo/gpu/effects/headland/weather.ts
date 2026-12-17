import { skyNoiseWgsl } from 'slop3.js/webgpu/sky-veils'

/** One screen-space waterline and one precipitation field span the horizon and the tower. */
export const weather = skyNoiseWgsl + /* wgsl */ `
  fn scale() -> f32 { return min(.237,.313*u.size.x/u.size.y); }
  fn origin() -> vec2f { return vec2f(.283,.01)*scale(); }
  fn beacon() -> vec2f { return origin()+vec2f(0.,.982*scale()); }

  fn whitewater(p: vec2f) -> f32 {
    let a = skyNoise(vec2f(p.x*24.+u.time*1.17,p.y*43.-u.time*.924));
    let b = skyNoise(vec2f(p.x*75.+u.time*2.39,p.y*84.-u.time*.513));
    return a+.38*b;
  }

  fn line(p: vec2f, surf: f32) -> f32 {
    let waves = sin(17.*p.x+u.time*2.42)+.621*sin(36.*p.x-u.time*2.93);
    let wave = .099*waves+.237*(surf-.666);
    return p.y+scale()*(1.343-wave);
  }

  fn precipitation(p: vec2f, zoom: f32, drift: f32) -> vec3f {
    let sky = motion.data[0];
    let storm = motion.data[1];
    let speed = drift*u.time;
    let snow = p*zoom+vec2f(.31*sin(p.y*6.+u.time*1.24)+.64*speed,2.14*speed);
    let seed = hash(floor(snow));
    let r = length(fract(snow)-.5-.349*sin(seed*vec2f(43.6,17.4)));
    let flake = (1.-smoothstep(.0,.13*seed+.019,r))*step(.658,seed)*storm.w;
    let rain = (p+vec2f(-p.y*(.079+.237*storm.x),speed*1.751))*vec2f(6.31,.971)*zoom;
    let id = hash(floor(rain));
    let dx = abs(fract(rain.x)-.123-id*.733);
    let bead = (1.-smoothstep(.017,.167,dx))*smoothstep(.18,.741,fract(rain.y));
    let drop = bead*step(1.-.236*sky.y,id);
    return vec3f(.673,.843,1.)*(flake+.333*drop);
  }

  fn mist(p: vec2f) -> vec3f {
    let d = length(p-beacon());
    let wet = precipitation(p,19.1,1.)+precipitation(p,34.4,.829)*.618;
    return wet+vec3f(1.,.597,.241)*(.61*exp(-19.*d)+.413*exp(-49.*d));
  }
`
