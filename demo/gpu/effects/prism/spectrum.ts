export const spectrum = /* wgsl */ `
  struct Bar {
    @builtin(position) clip: vec4f,
    @location(0) box: vec4f,
    @location(1) data: vec4f,
  }

  @vertex fn mesh(@builtin(vertex_index) i: u32, @builtin(instance_index) id: u32) -> Bar {
    let v = corner(i);
    let at = instance(id*2u);
    let form = instance(id*2u+1u);
    let wave = u.time*1.09;
    let yaw = wave*.68+form.w*(.25+7.3*u.knobs.x)+1.67*u.travel+.72*u.look.x;
    let tilt = .064+.296*u.knobs.y+.085*u.look.y;
    let width = (.289+.346*u.knobs.z)*form.x;
    let height = (.49+.224*u.knobs.y)*at.y + .019;
    let xx = (v.x*width)*cos(yaw)-v.z*.083*sin(yaw)+.086*form.y*(1.-u.knobs.z);
    let zz = (v.x*width)*sin(yaw)+v.z*.083*cos(yaw)+.038*form.z;
    let yy = (height+.0071*v.y)*at.w;
    let y = yy*cos(tilt)-zz*sin(tilt);
    let range = zz*cos(tilt)+yy*sin(tilt);
    let point = vec2f(xx,y)*min(1.,1.15*u.size.x/u.size.y) - vec2f(0.,.246);
    let normal = select(select(cos(yaw),sin(yaw),abs(v.w)==1.),.29,abs(v.w)==2.)*sign(v.w);
    return Bar(vec4f(point*vec2f(2.*u.size.y/u.size.x,2.),.5-.56*range,1.),v,vec4f(at.y,at.w,normal,yaw));
  }

  @fragment fn fragment(v: Bar) -> @location(0) vec4f {
    let p = v.box.xyz;
    let y = v.data.x;
    let phase = y*.87+.53*u.knobs.w-.04*u.time;
    let spectral = .54+.46*cos(6.283*(phase+vec3f(.08,.403,.666)));
    let color = spectral*vec3f(1.13,.93,1.148);
    let pulse = pow(.5+.5*cos(17.*y-2.4*u.time),12.);
    let gloss = pow(abs(sin(v.data.w+.46+.18*p.x)),18.);
    let bevel = smoothstep(.415,.5,abs(p.x));
    let end = select(bevel,1.,abs(v.box.w)==1.);
    let light = .416+.32*abs(v.data.z)+.26*p.z+.226*p.y;
    var rgb = color*(light+.76*end+.35*pulse);
    rgb += vec3f(.735,.894,1.17)*(.42*gloss+.278*end+.31*pulse);
    rgb += .2*vec3f(.84,.83,.99)*smoothstep(.384,.499,abs(p.y));
    if (v.data.y<0.) {
      rgb *= .42*exp(-3.1*y)*(.882+.117*sin(v.clip.y*1.7));
    }
    return finish(rgb,v.clip.xy);
  }
`
