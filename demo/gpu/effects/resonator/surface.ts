/** Share the pipe positions with the floor reflections and acoustic halos. */
export const instrument = /* wgsl */ `
  fn scale() -> f32 { return min(.209,.182*u.size.x/u.size.y); }
  fn angle() -> f32 { return .187*sin(.233*u.time)+u.look.x*.251; }
  fn pitch() -> f32 { return .141-.09*u.look.y; }
  fn stopHeight(x: f32) -> f32 { return 1.715-.078*x*x; }
`

export const surface = instrument + /* wgsl */ `
  @vertex fn mesh(@builtin(vertex_index) i: u32) -> Surface {
    let v = corner(2u*i);
    let f = corner(2u*i+1u);
    let index = i32(f.w)%10;
    var p = v.xyz;
    if(f.w>10.){
      let sample = motion.data[index];
      let h = stopHeight(f32(index)-5.);
      if(f.w>20.) { p.y += .215*sample.y+.029*sin(u.time+f.w); }
      else { p.y += -.012+(h-.184)*(.033+.94*sample.y); }
    }
    let q = tilt(yaw(p,angle()),pitch());
    let normal = tilt(yaw(f.xyz,angle()),pitch());
    return Surface(clip((q.xy-vec2f(0.,.505))*scale(),q.z),v,normal,vec4f(q,f.w));
  }

  fn column(v: Surface, tone: vec4f, index: i32) -> vec3f {
    let color = rgb(v.local.w);
    let n = normalize(v.normal);
    let x = n.x;
    let y = v.local.y+.115;
    let wave = y*(15.+.053*motion.data[0].z+f32(index))-.75*u.time+tone.x*2.;
    let coil = abs(x-.56*sin(wave));
    let thread = (1.-smoothstep(.004,.15,coil))*(.62+.38*cos(wave));
    let core = .45*pow(saturate(n.z),3.)+.16*abs(sin(y*81.+tone.x));
    let spec = .87*exp(-59.*abs(x+.586))+.58*exp(-29.*abs(x-.719));
    let glass = color*(.218+core+.91*tone.y+.73*thread);
    return glass+spec+vec3f(.378,.817,1.)*edge(n)*.51+thread*.287;
  }

  @fragment fn fragment(v: Surface) -> @location(0) vec4f {
    let key = normalize(vec3f(-.41,.718,.67));
    let n = normalize(v.normal);
    let i = i32(v.world.w)%10;
    let base = rgb(v.local.w);
    var c = enamel(v,key);
    if(i!=0 && (v.world.w<10. || v.world.w>20.)){
      let tone = motion.data[i];
      c = column(v,tone,i);
      if(v.local.y<-.4 || v.world.w>20.) {
        c = base*(.83+tone.y)+pow(saturate(n.z),6.)*.29+edge(n)*.41;
      }
    } else if (base.r>.61) {
      c = alloy(v);
    } else if(v.local.z>.318 && abs(v.local.x)<2.){
      let bars = fract(v.local.x*17.35+.49);
      let h = abs(v.local.y+.62);
      let tick = step(.87,bars)*step(h,.03+.035*step(.49,fract(v.local.x*8.675)));
      c += tick*vec3f(.85,.51,.183);
    }
    return pigment(c);
  }
`
