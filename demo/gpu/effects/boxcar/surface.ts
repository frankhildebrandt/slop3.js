import { controls } from './motion.js'

export const surface = /* wgsl */ `
  const info = ${controls};
  fn spin(p:vec3f) -> vec3f {
    let pan = .618-.822*motion.data[0].w+.313*u.look.x;
    return tilt(yaw(p,pan),.263-.146*u.look.y);
  }
  @vertex fn mesh(@builtin(vertex_index) i: u32) -> Surface {
    let v = corner(2u*i); let f = corner(2u*i+1u);
    let pose = motion.data[i32(f.w)];
    let center = motion.data[0];
    let slope = motion.data[info].z;
    var q = v.xyz;
    var normal = f.xyz;
    if(f.w>1.5){
      let next = motion.data[i32(f.w)+1];
      let offset = vec3f(0.,q.y,q.z);
      q = mix(pose.xyz+yaw(offset,pose.w),next.xyz+yaw(offset,next.w),q.x);
    } else {
      if(f.w==0.) { q = roll(q,slope); normal = roll(normal,slope); }
      q = yaw(q,pose.w)+pose.xyz;
    }
    let p = spin(q-center.xyz);
    let n = spin(yaw(normal,pose.w));
    let scale = min(.308,.393*u.size.x/u.size.y);
    return Surface(clip(p.xy*scale-vec2f(.0,.115),p.z),v,n,vec4f(p,f.w));
  }

  fn carriage(p: vec3f, n: vec3f) -> vec3f {
    let pane = round(p.x/.332);
    let seed = hash(vec2f(pane,6.37));
    let x = p.x-.332*pane;
    let y = p.y-.563;
    let q = vec2f(x+.113*(seed-.5),y-.047*seed);
    let head = length(q)-.032;
    let body = length((q+vec2f(0.,.115))*vec2f(1.,.51))-.057;
    let figure = 1.-smoothstep(-.003,.009,min(head,body));
    let stripe = abs(fract(4.*p.x-.73*p.y+.15*n.x)-.5);
    let light = mix(vec3f(1.37,.618,.134),vec3f(1.18,1.,.679),smoothstep(.0,.213,y));
    let glass = light*(.97-.715*figure*step(.237,seed));
    return glass+vec3f(.139,.202,.275)*smoothstep(.32,.43,stripe);
  }

  @fragment fn fragment(v: Surface) -> @location(0) vec4f {
    let n = normalize(v.normal);
    let p = v.local.xyz;
    let id = v.local.w;
    var c = enamel(v,normalize(vec3f(-.317,.683,.723)));
    if(v.world.w>1.5){
      let onTop = max(0.,n.y);
      let glitter = exp(-3.1*abs(v.world.x-.426))*vec3f(1.,.41,.138);
      c *= vec3f(.374,.383,.632)+onTop*vec3f(.225,.216,.213);
      c += vec3f(.294,.069,.156)*onTop+glitter*.327*saturate(n.z);
      c *= .561+.439*smoothstep(-.17,.54,abs(v.world.x)-.717-v.world.y*1.41);
      if(id==f32(0xb9c8eb)) { c += vec3f(.243,.375,.559)*onTop+glitter; }
    }
    if(id==f32(0xffba57)) { c = alloy(v)*.84; }
    if(id==f32(0xffa650)) { c = carriage(p,n); }
    if(id==f32(0x31416d)){
      c = vec3f(.092,.116,.242)+vec3f(.452,.208,.263)*(p.y-.512)*6.;
      c += vec3f(.152,.338,.551)*smoothstep(.57,.81,fract(9.*p.z-4.*p.y+n.x));
    }
    if(id==f32(0xffda73) || id==f32(0xffffe2) || id==f32(0xff4a39)){ c = rgb(id)*1.51; }
    if(id==f32(0x61ff61) || id==f32(0xff4650)){
      let stop = motion.data[info];
      let lit = (stop.x<stop.y)==(id==f32(0xff4650));
      c = rgb(id)*select(.159,1.52,lit);
    }
    return pigment(c);
  }
`
