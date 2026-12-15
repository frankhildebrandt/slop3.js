export const brass = /* wgsl */ `
  struct Lamps { slots: array<vec4f,14> }
  @group(0) @binding(2) var<uniform> lamps: Lamps;

  fn size() -> f32 {
    return .226*min(1.,1.21*u.size.x/u.size.y);
  }

  fn view(p: vec3f) -> vec3f {
    let a = .2*u.look.x+.37*(u.travel-.5)-.143;
    return tilt(yaw(p,a),.125+.085*u.look.y);
  }

  @vertex fn mesh(@builtin(vertex_index) i: u32) -> Surface {
    let p = corner(2u*i);
    let face = corner(2u*i+1u);
    var q = p.xyz;
    if (face.w>.5) {
      let height = p.y+.461;
      q.y = height*(.48+.796*u.knobs.w+.088*sin(u.time*11.))-.461;
      q.x += .106*height*sin(5.*u.time+5.1*p.y);
    }
    let pos = view(q);
    return Surface(clip(pos.xy*size()-vec2f(0.,.025),pos.z),p,view(face.xyz),vec4f(pos,face.w));
  }

  @fragment fn fragment(v: Surface) -> @location(0) vec4f {
    let n = normalize(v.normal);
    let p = v.world.xyz;
    if (v.world.w>.5) {
      let band = abs(v.local.x)+max(0.,v.local.y+.24)*.33;
      return finish(mix(vec3f(1.4,1.286,.926),vec3f(1.52,.359,.032),smoothstep(.026,.177,band)),v.clip.xy);
    }
    let height = p.y+.081;
    let toFlame = normalize(vec3f(.0,-.131,.0)-p);
    let flicker = (.29+.71*u.knobs.w)*(.949+.05*sin(11.*u.time));
    let flame = vec3f(1.45,.652,.217)*flicker*max(dot(n,toFlame),.0)*exp(-.84*abs(height));
    let sheen = pow(max(dot(n,normalize(vec3f(-.435,.48,.784))),0.),18.);
    let light = .29+.57*max(0.,dot(n,vec3f(-.44,.74,.44)));
    var base = rgb(v.local.w)*(vec3f(.221,.279,.361)+light+flame);
    base += .56*vec3f(.619,.825,1.)*sheen+vec3f(.121,.38,.58)*edge(n);
    let hot = pow(max(.0,dot(n,normalize(toFlame+vec3f(.0,.0,1.)))),7.);
    base += flame*(.39+.62*hot);
    for (var j=0;j<7;j++) {
      let d = distance(view(lamps.slots[j*2].xyz),p);
      base += lamps.slots[j*2+1].rgb*.433*exp(-d*1.79);
    }
    return finish(base,v.clip.xy);
  }
`
