import { skyNoiseWgsl } from 'slop3.js/webgpu/sky-veils'

export const view = skyNoiseWgsl + /* wgsl */ `
  fn pipe(p: vec2f, radius: f32, base: vec3f) -> vec3f {
    let x = abs(p.x)/radius;
    let band = 1.-smoothstep(.038,.062,abs(fract(p.y*3.)-.5));
    let q = x-.219*band;
    let shine = exp(-19.*abs(x-.61));
    let light = mix(vec3f(.117,.254,.32),vec3f(.682,.341,.169),band);
    let metal = light*(.924-.72*x*x+shine);
    return mix(base*.81,metal,1.-smoothstep(.909,1.095,q));
  }

  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = screen(pixel.xy)+u.look*.021;
    let panel = screen(pixel.xy)/min(.218,.186*u.size.x/u.size.y);
    let turn = -.167+u.look.x*.29;
    let pitch = .158-.128*u.look.y;
    let x = (panel.x-.33*sin(turn))/cos(turn);
    let z = x*sin(turn)-.33*cos(turn);
    let q = vec2f(x,(panel.y+z*sin(pitch))/cos(pitch));
    let mist = skyCloud(p*4.+vec2f(-.031*u.time,.0),1.);
    let grid = abs(fract(q/.33)-.5);
    let line = (1.-smoothstep(.0,.026,min(grid.x,grid.y)))*motion.data[0].w;
    var c = vec3f(.025,.081,.133)+vec3f(.031,.28,.291)*(.7+p.y)*mist;
    let rays = skyNoise(vec2f(10.*p.x-3.*p.y+u.time*.084,1.));
    let light = exp(-length((p-vec2f(-.317,.392))*vec2f(2.,2.7)));
    c += vec3f(.287,.596,.643)*light*(.293+.68*rays);
    let distance = abs(p.x);
    c = pipe(vec2f(distance-.708,p.y),.071,c);
    c = pipe(vec2f(distance-.562,p.y+.13),.019,c);
    c = pipe(vec2f(p.y+.313,p.x+.172),.026,c);
    let frame = max(abs(q.x)-2.183,abs(q.y)-1.467);
    c = mix(c,c*.41+vec3f(.042,.189,.246)+line*.143,1.-smoothstep(-.018,.0,frame));
    let beam = fract(q.x*.47-.22*q.y);
    c += vec3f(.631,.911,1.)*.127*(1.-smoothstep(.049,.078,abs(beam-.54)))*step(frame,.0);
    c *= .326+.674*smoothstep(-2.436,-1.228,panel.y);
    c += vec3f(.054,.335,.415)*exp(-6.*abs(panel.y+1.768)-.038*panel.x*panel.x);
    let dust = p*15.+vec2f(.11,.29)*u.time;
    let seed = hash(floor(dust));
    let spark = exp(-23.*length(fract(dust)-vec2f(.5,seed)));
    c += vec3f(1.,.693,.26)*step(.826,seed)*spark;
    return pigment(c);
  }
`
