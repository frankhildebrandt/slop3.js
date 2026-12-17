export const driver = /* wgsl */ `
  @vertex fn mesh(@builtin(vertex_index) i: u32) -> Surface {
    let local = corner(2u*i);
    let face = corner(2u*i+1u);
    let rider = select(0.,1.,face.w==1. || face.w==2.);
    let angle = -atan(course(.01)*100.)+.062*sin(u.time*1.2)*rider;
    let k = sin(u.past.x*8.43);
    let a = .036*cos(.527*u.past.x)+.018*k;
    let p = roll(yaw(local.xyz,angle),a);
    let n = roll(yaw(face.xyz,angle),a);
    let pos = p+vec3f(.0,.012*k+.037*rider*sin(4.8*u.time),0.);
    return Surface(perspective(pos),local,n,vec4f(pos,face.w));
  }

  @fragment fn fragment(v: Surface) -> @location(0) vec4f {
    let n = normalize(v.normal);
    let p = v.local.xyz;
    let c = rgb(v.local.w);
    let light = max(.0,dot(n,normalize(vec3f(.47,.78,.65))));
    let violet = vec3f(.572,.12,.952)*saturate(-n.x);
    let blue = vec3f(.135,.461,.698)*saturate(n.x);
    let finishMetal = pow(max(.0,dot(n,normalize(vec3f(-.21,.39,.693)))),38.);
    let lamp = min(length(p-vec3f(0.,.95,.703)),1.71*length(vec3f(abs(p.x)-.543,p.y+.384,p.z-.902)));
    var base = c*(vec3f(.452,.351,.422)+.854*light);
    base += .5*(violet+blue)+.57*edge(n)*vec3f(.18,.646,.911)+.32*finishMetal;
    base += vec3f(1.13,.789,.283)*u.knobs.w*(2.4*exp(-6.33*lamp)+.19*saturate(n.y));
    if (v.world.w>1.5) { base = vec3f(.991,.927,.71)*(.62+.69*u.knobs.w); }
    if (p.y<-.03 && p.y>-.73 && c.x>.75 && c.y<.56) {
      let wood = sin(132.*p.y+4.*sin(2.1*(p.x+p.z)+5.*p.y));
      base *= .868+.094*wood+.051*sin(286.*p.y-17.*wood+6.*p.x);
    }
    return pigment(base);
  }
`
