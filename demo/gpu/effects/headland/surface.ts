import { weather } from './weather.js'

export const surface = weather + /* wgsl */ `
  @vertex fn mesh(@builtin(vertex_index) i: u32) -> Surface {
    let v = corner(2u*i); let f = corner(2u*i+1u);
    var p = v.xyz;
    if(f.w>.5){p+=motion.data[i32(f.w)+1].xyz;}
    let a = .491+u.look.x*.428;
    let q = tilt(yaw(p,a),.082);
    return Surface(clip(q.xy*scale()+origin(),q.z),v,tilt(yaw(f.xyz,a),.082),vec4f(q,f.w));
  }

  fn masonry(p: vec3f) -> f32 {
    let course = 13.*p.y;
    let stone = vec2f(5.31*(p.x+p.z)+.5*floor(course),course);
    let seam = abs(fract(stone)-.5);
    let grout = smoothstep(.417,.518,max(seam.x,seam.y));
    let stain = skyCloud(vec2f(p.x+p.z,.439*p.y)*25.,1.)-.5;
    return .957-.139*grout+.237*stain+.126*(hash(floor(stone))-.5);
  }

  @fragment fn fragment(v: Surface) -> @location(0) vec4f {
    let sky = motion.data[0];
    let p = screen(v.clip.xy);
    let n = normalize(v.normal);
    let rock = v.world.w>.5 || v.local.w==f32(0x414559);
    let lamp = v.local.w==f32(0xffe46a);
    var c = enamel(v,normalize(vec3f(-.719,.531,.183)));
    c *= vec3f(.729,.774,.886)+vec3f(.29,.317,.428)*sky.z;
    if(rock){
      let frost = smoothstep(.189,.827,n.y);
      let grain = skyCloud(v.world.xy*vec2f(12.,8.)+.337*v.world.z,1.);
      let salt = skyNoise(v.world.xy*59.);
      let glints = smoothstep(.524,.812,grain+.085*salt)*saturate(n.y);
      c = c*vec3f(.421,.551,.618)*(.526+grain+.29*salt)+.174*glints;
      c += vec3f(.567,.65,.716)*sky.x*frost;
      let foam = whitewater(p);
      let height = line(p,foam);
      if(height<.0){ discard; }
      c += vec3f(.526,.746,.871)*exp(-height*51.)*(.727+.47*foam);
    } else {
      let red = v.local.w==f32(0xff4029);
      let white = v.local.w==f32(0xffead1);
      if(white || red) { c *= masonry(v.local.xyz); }
      if(red) { c += vec3f(.159,.033,.014); }
      c += vec3f(.558,.621,.672)*sky.x*max(n.y,0.);
      if(lamp) { c = vec3f(1.493,1.13,.436)+.334*sin(v.local.y*119.); }
    }
    c += vec3f(.651,.357,.139)*exp(-26.*length(p-(origin()+vec2f(-.16,-.149))))*.526;
    return pigment(c+mist(p));
  }
`
