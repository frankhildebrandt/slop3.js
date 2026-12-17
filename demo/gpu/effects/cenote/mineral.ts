export const mineral = /* wgsl */ `
  struct Spring {
    @builtin(position) clip: vec4f,
    @location(0) cell: vec4f,
    @location(1) flow: vec4f,
  }
  @vertex fn mesh(@builtin(vertex_index) i: u32, @builtin(instance_index) id: u32) -> Spring {
    let cell = corner(2u*i);
    let flow = corner(2u*i+1u);
    let yaw = -.42+2.66*(u.knobs.w-.5)+.45*(u.travel-.5)+.29*u.look.x+.09*sin(.4*u.time);
    let tilt = .48+.12*u.look.y+.11*(u.travel-.5);
    let p = cell.xyz;
    let h = (p.y-11.)*(.62+.68*u.knobs.x);
    let x = p.x*cos(yaw)-p.z*sin(yaw);
    let z = p.x*sin(yaw)+p.z*cos(yaw);
    let y = h*cos(tilt)-z*sin(tilt);
    let range = h*sin(tilt)+z*cos(tilt);
    let s = .0184*min(1.,.924*u.size.x/u.size.y)*(1.-.086*smoothstep(.71,1.,u.knobs.x));
    let point = s*vec2f(x,y)+vec2f(.004,-.027);
    return Spring(vec4f(point*vec2f(2.*u.size.y/u.size.x,2.),.5-.19*s*range,1.),cell,flow);
  }

  @fragment fn fragment(v: Spring) -> @location(0) vec4f {
    let p = v.cell.xyz;
    let xz = p.xz;
    let foam = v.flow.w;
    let t = u.time*(.21+1.7*u.knobs.y);
    let depth = v.flow.z;
    let phase = p.y+.12*sin(p.x*2.3)+.07*cos(p.z*3.15);
    let ledge = .045*sin(phase*9.9)+.013*sin(phase*24.2);
    let face = v.flow.xy;
    let light = .765+.231*face.x-.173*face.y;
    let cut = hash(floor(p.xz-.051*face)+floor(p.y)*93.);
    let damp = 1.-smoothstep(.013,.29,fract((p.y+.11)/5.));
    let whiten = mix(vec3f(.297,.249,.435),vec3f(1.42,1.29,1.01),u.knobs.z);
    let flake = hash(floor(p.xz*5.)+floor(p.y*7.)*519.);
    let mineral = .52+.39*cos(phase*.953+.43*sin(p.x*.57));
    var rgb = (whiten + ledge + .066*flake)*light*mix(vec3f(.837,.908,1.),vec3f(1.12,1.03,.91),mineral);
    let shelf = smoothstep(.49,.84,fract((p.y+.17)/5.));
    rgb += shelf*.095*vec3f(1.,1.09,.96);
    let algae = smoothstep(.276,.912,cut+.24*sin(.77*p.x+1.2*p.z));
    rgb *= mix(vec3f(1.),vec3f(.328,.736,.472),damp*algae*.861);
    if (v.cell.w==1.) {
      let q = vec2f(xz.x*1.57+xz.y*.33,xz.y*2.36);
      let stripe = cos(q.x+.98*sin(q.y+t))+sin(q.y-.97*t+.8*sin(q.x*.61+t));
      let caustic = .03/(.046+abs(stripe+.26*sin(q.x+q.y-t*.77)));
      let sparkle = smoothstep(1.63,2.,sin(q.x*2.43+1.1*t)+sin(q.y*3.3+2.4*t+.88*sin(q.x)));
      let bank = smoothstep(.12,1.03,.68+.27*cos(p.x*.46)+.17*sin(p.z*.53));
      let basin = saturate((depth-1.)*.381)*bank;
      rgb = mix(vec3f(.149,.964,.882),vec3f(.017,.218,.574),basin);
      rgb += vec3f(.158,.311,.344)*caustic+.029*stripe+.54*sparkle;
      let eddy = smoothstep(.28,.99,.49+.27*stripe+.28*caustic);
      rgb = mix(rgb, vec3f(.94,1.06,1.13),foam*(.26+.67*eddy));
      rgb += vec3f(.901,.709,.301)*smoothstep(8.,22.,p.x)*smoothstep(-2.,.04,stripe)*.274;
    } else if (v.cell.w==2.) {
      let line = p.x+p.z;
      let column = line+.042*cos(phase*1.6+3.8*t);
      let stream = .56*cos(column*7.1)+.31*sin(column*13.)+.14*sin(column*22.);
      let bubbles = sin(phase*3.+t*14.+4.3*stream+column*9.);
      let veil = .43+.29*stream+.081*bubbles;
      let crest = smoothstep(.78,1.,fract((p.y+.19)/5.));
      rgb = mix(vec3f(.014,.586,.842),vec3f(.913,1.11,1.16),veil+.27*crest);
    } else if (length(face)<.1) {
      rgb = whiten*1.18+flake*.08;
    }
    if (v.cell.w==3.) { rgb = vec3f(.273,.092,.166)*light; }
    if (v.cell.w==4.) {
      rgb = mix(vec3f(.624,.068,.282),vec3f(1.25,.693,.777),smoothstep(22.,29.,p.y)+.174*cut+.18*flake)*light;
      if (length(face)<.1) { rgb+=vec3f(.288,.207,.197); }
    }
    rgb += .114*vec3f(1.,.62,.35)*smoothstep(2.,21.,p.y);
    rgb = mix(vec3f(.082,.528,.586),rgb,smoothstep(-1.,2.,p.y));
    return pigment(rgb);
  }
`
