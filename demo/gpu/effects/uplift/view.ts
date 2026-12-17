import { alps } from '../alps.js'

export const view = alps + /* wgsl */ `
  fn ridge(x: f32, seed: f32) -> f32 {
    let k = floor(x);
    return mix(hash(vec2f(k,seed)),hash(vec2f(k+1.,seed)),fract(x));
  }

  fn silhouette(x: f32, f: f32) -> f32 {
    let peak = ridge(x*3.09,2.+f*12.)*.292;
    let rough = .093*ridge(x*15.,31.+f)+.037*ridge(x*53.,71.+f)+.012*ridge(x*170.,99.+f);
    return peak+rough-.132-.129*f;
  }

  fn streets(p: vec2f) -> f32 {
    var cover = 0.;
    for (var i = 0; i < 9; i++) {
      let a = motion.data[i+1];
      let x = fract((p.x-a.x+.045*u.time)*.5)*2.-1.;
      let h = p.y-.23-a.y*.49-a.w*.21+.032*x;
      cover += a.z*exp(-9.*(x*x+29.*h*h));
    }
    return cover;
  }

  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = screen(pixel.xy)+u.look*.024;
    let sun = vec2f(-min(.442,.237*u.size.x/u.size.y),.253);
    var c = dawn(p,sun,streets(p));
    let warmth = exp(-2.39*abs(p.x-sun.x));
    for (var k = 0; k < 4; k++) {
      let f = f32(k);
      let parallax = .012*u.time+.061*u.travel-.042*u.look.x;
      let s = p.x + parallax*(1.+f*f*.38) + 2.71*f;
      let h = silhouette(s,f);
      let drop = h-p.y;
      if(drop>-.002) {
        let slope = clamp((silhouette(s+.024,f)-silhouette(s-.024,f))*21.,-1.,1.);
        let stone = crags(vec2f(s,p.y),drop,slope,h*.55+.053-.012*f,f/3.,warmth);
        c = mix(c,stone,smoothstep(-.0015,.0015,drop));
      }
    }
    let air = skyCloud(vec2f(4.1*p.x+u.time*.059,p.y*16.+.47*sin(p.x*7.)),1.);
    let mist = smoothstep(.35,.82,air)*smoothstep(.0,.32,.053-p.y);
    c = mix(c,vec3f(.721,.618,.765)+warmth*vec3f(.38,.086,.073),mist*.31);
    let shaft = (p.x-sun.x)/max(.066,sun.y-p.y);
    let rays = skyNoise(vec2f(3.*shaft,32.))+.38*skyNoise(vec2f(12.*shaft,17.));
    c += vec3f(1.,.54,.237)*(.59*exp(-length(p-sun)*6.52)+.152*warmth*rays*saturate(sun.y-p.y));
    return pigment(c);
  }
`
