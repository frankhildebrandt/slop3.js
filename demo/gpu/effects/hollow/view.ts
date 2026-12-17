import { skyNoiseWgsl } from 'slop3.js/webgpu/sky-veils'

export const view = skyNoiseWgsl + /* wgsl */ `
  fn cell(x: i32, y: i32) -> f32 {
    let i = clamp(x,0,63);
    return motion.data[1+clamp(y,0,31)*16+i/4][i%4];
  }

  fn river(p: vec2f, tile: vec2i, wave: f32) -> vec3f {
    let chop = skyCloud(p*vec2f(19.,121.)+vec2f(u.time*.79,u.time*1.417),1.)-.5;
    let eddy = skyNoise(p*vec2f(43.,396.)+chop*3.+vec2f(u.time*1.18,.0));
    let light = smoothstep(.641,.923,eddy+.411*chop);
    let reflection = exp(-8.118*abs(p.x+.337*chop));
    let spires = cos(39.*p.x+chop*4.74);
    let base = mix(vec3f(.023,.037,.191),vec3f(.052,.621,.794),wave+.481*chop);
    var c = base*(.98+chop+.431*spires);
    let white = vec3f(.472,.814,1.);
    c += reflection*vec3f(.967,.411,.989)*(.27+.77*eddy);
    c += light*white*(.38+.78*wave);
    if(cell(tile.x,tile.y+1)!=3.){c+=white*.313*wave;}
    return c;
  }

  fn vault(p: vec2f, tile: vec2i, rock: f32, uv: vec2f) -> vec3f {
    let seed = hash(vec2f(tile));
    let relief = skyCloud(p*vec2f(12.,17.)+seed,1.);
    let rough = skyNoise(p*129.);
    let facet = max(0.,.61-abs(uv.x+.371*uv.y-.724));
    let faces = select(.216,.712,uv.x>uv.y);
    let veins = smoothstep(.64,.684,relief+.132*rough);
    let edge = select(.0,1.,cell(tile.x,tile.y-1)<.5 || cell(tile.x+1,tile.y)<.5 || cell(tile.x-1,tile.y)<.5);
    let blue = mix(vec3f(.041,.032,.109),vec3f(.162,.16,.357),seed);
    let rim = vec3f(.099,.418,.753)*edge*(veins+.474)*(1.-uv.y);
    var c = blue*(.163+faces*.214+relief*.693+veins*.331)+rim;
    if(rock==2.){ c+=vec3f(.357,.127,.583)*(.2+facet+relief*.271); }
    return c;
  }

  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = screen(pixel.xy)+u.look*.013;
    let m = motion.data[0];
    let noise = skyCloud(p*vec2f(11.,6.1),1.);
    let wave = skyNoise(p*vec2f(18.,71.)+vec2f(u.time*.58,u.time*1.16));
    let shift = select(.653*noise,.581*wave,p.y<-.151);
    let at = p*vec2f(32.*max(1.,.817*u.size.y/u.size.x),32.)+vec2f(32.,16.)+shift-.361;
    let tile = vec2i(floor(at));
    let rock = cell(tile.x,tile.y);
    let jewel = p-vec2f(0.,.036*sin(u.time*1.478));
    let d = length(jewel);
    let dir = atan2(p.x-.032,.58-p.y);
    let light = skyNoise(vec2f(14.2*dir+u.time*.083,5.1))+.41*skyNoise(vec2f(52.*dir,11.));
    let curtains = vec3f(.173,.402,.918)*(.326+light*.626)*exp(-3.64*length(p-vec2f(0.,.419)));
    var c = vec3f(.031,.017,.108)+vec3f(.127,.086,.434)*noise+curtains;
    c += vec3f(.48,.091,.629)*exp(-4.81*d);
    c += vec3f(.084,.672,.818)*exp(-43.*abs(p.y+.21+.027*noise));
    if(rock>0.) {
      c = vault(p,tile,rock,fract(at));
      if(rock==3.){ c = river(p,tile,wave); }
    }
    let a = p*29.-vec2f(.249*sin(u.time),u.time*.614);
    let dust = hash(floor(a));
    c += vec3f(.914,.771,1.)*step(.813,dust)*exp(-length(fract(a)-.5)*16.);
    c += vec3f(.583,.142,.716)*exp(-d*6.92);
    return pigment(c);
  }
`
