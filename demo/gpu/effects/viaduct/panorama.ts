import { engine } from './engine.js'
import { summit } from './summit.js'

export const panorama = /* wgsl */ `
  struct Train { camera: vec4f, cars: array<vec4f, 5> }
  @group(0) @binding(1) var<uniform> track: Train;
  fn mask(d: f32) -> f32 {
    let anti = .79/u.size.y;
    return 1.-smoothstep(-anti,anti,d);
  }
  fn rect(p: vec2f,r: vec2f) -> f32 {
    return mask(max(abs(p.x)-r.x,abs(p.y)-r.y));
  }

  ${summit}
  ${engine}

  fn arches(c: vec3f, q: vec2f) -> vec3f {
    let x = q.x+track.camera.x;
    let y = q.y+track.camera.y-.12*u.knobs.z*x+.047*cos(1.96*x);
    let arch = vec2f((fract(x/.38)-.5)*.38,max(0.,y+.236));
    let d = length(arch)-.155;
    let blocks = vec2f(x*18.+.5*floor(y*37.),y*37.);
    let joint = step(.934,fract(blocks.x))+step(.933,fract(blocks.y));
    let stone = hash(floor(blocks))-.5;
    var masonry = vec3f(.36,.224,.256) + .067*stone-.047*joint+.41*y;
    let wedges = fract(7.96*atan2(arch.y,arch.x));
    masonry = mix(masonry,vec3f(.716,.413,.326)-.179*step(.89,wedges)+.8*y,mask(d-.023)*step(-.237,y));
    masonry = mix(masonry,ink,mask(d-.002));
    let wall = min(mask(-d),mask(y+.039));
    var a = mix(c,masonry,wall);
    let trimLine = mask(abs(y+.036)-.004)+mask(abs(y+.067)-.002);
    a = mix(a,vec3f(.828,.428,.239),trimLine);
    a = mix(a,ink,mask(abs(y+.013)-.013));
    return mix(a,trim,mask(abs(y+.004)-.002));
  }

  fn steam(base: vec3f, local: vec2f) -> vec3f {
    var c = base;
    for (var i=0;i<13;i++) {
      let t = fract(f32(i)/13.+.191*u.time);
      let center = vec2f(.083-.807*t*t,.169+.229*sqrt(t)+.023*sin(31.*t));
      let radius = .014+.114*t;
      let fuzz = skyNoise(local*42.+vec2f(0.,-u.time*.47));
      let opacity = (1.-smoothstep(.41,1.22,length(local-center)/radius+.56*(fuzz-.5)))*(1.-t);
      c = mix(c,vec3f(1.14,.87,.735)+.126*fuzz,.89*opacity);
    }
    return c;
  }

  fn pines(c: vec3f, point: vec2f) -> vec3f {
    var result = c;
    for (var i=0;i<2;i++) {
      let layer = f32(i);
      let x = 7.*point.x+track.camera.x*(9.+3.*layer);
      let tree = hash(vec2f(floor(x),layer));
      let base = -.69+.275*tree+.148*abs(point.x)-.11*layer;
      let p = vec2f(fract(x)-.5,(base-point.y)*6.);
      let branches = .62+.33*fract(p.y*4.)+.12*sin(x*38.+p.y*35.);
      let side = abs(p.x)-.51*branches*p.y;
      let fir = mask(max(side,-p.y)*.14);
      result = mix(result,mix(vec3f(.032,.088,.155),vec3f(.012,.026,.075),layer),fir);
    }
    return result;
  }

  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = screen(pixel.xy);
    let q = p/min(1.12,.819*u.size.x/u.size.y)+vec2f(max(0.,track.cars[0].x-.341),0.);
    var c = arches(valley(p),q);
    for (var i=4;i>=0;i--) {
      let pose = track.cars[i];
      let delta = q-pose.xy;
      let local = vec2f(dot(delta,pose.zw),dot(delta,vec2f(-pose.w,pose.z)));
      if (i==0) {
        if(local.y > .14){ c = steam(c,local); }
        c = locomotive(c,local);
      } else if (abs(local.x)<.16) { c = carriage(c,local); }
    }
    return finish(pines(c,p),pixel.xy);
  }
`
