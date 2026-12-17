export const enamel = /* wgsl */ `
  struct Pilot {
    @builtin(position) clip: vec4f,
    @location(0) cell: vec4f,
    @location(1) normal: vec3f,
  }

  @vertex fn mesh(@builtin(vertex_index) i: u32, @builtin(instance_index) id: u32) -> Pilot {
    let cell = corner(2u*i);
    let face = corner(2u*i+1u);
    let phase = face.w*75.7;
    let spread = 1.-smoothstep(-.23,.32,u.knobs.x-.058*face.w);
    let yaw = -.45+5.3*(u.knobs.y-.5)+.43*(u.travel-.5)+.27*u.look.x+.12*sin(.86*u.time);
    let spin = yaw+.63*spread*sin(phase);
    let xz = mat2x2f(cos(spin),-sin(spin),sin(spin),cos(spin));
    var p = cell.xyz + spread*vec3f(9.*sin(phase),5.7*(face.w-2.),7.*cos(phase));
    if (cell.w==7.) {
      p.y = -14.+(cell.y+14.)*(.39+1.4*u.knobs.w)*(.9+.1*sin(23.*u.time+sign(cell.x)));
    }
    let lateral = xz*p.xz;
    let n = xz*face.xz;
    let elevation = -.094+.11*u.look.y;
    let y = p.y-elevation*lateral.y;
    let bank = -.147+.062*sin(.98*u.time);
    let roll = mat2x2f(cos(bank),sin(bank),-sin(bank),cos(bank));
    let scale = .0181*min(1.,1.17*u.size.x/u.size.y)*(1.-.28*spread);
    let point = roll*vec2f(lateral.x,y)*scale+vec2f(.012,.039+.019*sin(1.9*u.time));
    let z = lateral.y + p.y*elevation;
    return Pilot(vec4f(point*vec2f(2.*u.size.y/u.size.x,2.),.5-.19*scale*z,1.),cell,vec3f(n.x,face.y,n.y));
  }

  @fragment fn fragment(v: Pilot) -> @location(0) vec4f {
    let p = v.cell.xyz;
    let tile = v.cell.w;
    let grain = hash(floor(p.xy+.5)+31.*floor(p.z+.5));
    let edge = abs(fract(p+.5)-.5);
    let seam = max(min(edge.x,edge.y),min(max(edge.x,edge.y),edge.z));
    let normal = normalize(v.normal+.022*p);
    let day = max(dot(normal,normalize(vec3f(-.66,.83,.61))),0.);
    let fill = max(0.,dot(normal,vec3f(.8,-.36,.2)));
    var albedo = vec3f(.96,.955,.99);
    if (tile==2.) { albedo = vec3f(1.25,.336,.071); }
    if (tile==3.) { albedo = vec3f(.237,.281,.405); }
    if (tile==5.) { albedo = vec3f(1.25,.66,.18); }
    var rgb = albedo*(vec3f(.38,.391,.576)+day*vec3f(.9,.78,.69));
    rgb += albedo*fill*vec3f(.54,.162,.337)+.18*vec3f(.55,.563,1.)*pow(1.-abs(normal.z),4.);
    if (tile==4.) {
      let q = vec2f(p.x+.5,p.y-8.5);
      let band = q.y+.38*q.x-.042*q.x*q.x+sin(2.5*u.knobs.y-.72*u.time);
      let glint = exp(-1.77*abs(band-3.7))+.6*exp(-6.*abs(band-2.6));
      rgb = vec3f(.029,.065,.173)+glint*.139*vec3f(.438,.85,1.)+.165*max(0.,p.y-9.)*vec3f(.26,.49,.73);
      rgb += vec3f(.71,.219,.339)*exp(-3.17*abs(q.y+4.49-.024*q.x*q.x));
      rgb += vec3f(.511,.84,1.)*pow(saturate(.0098*q.x*q.x+.017*q.y*q.y),4.);
      rgb += .58*vec3f(.1,.68,1.)*exp(-.72*length(vec2f(abs(p.x)-3.5,p.y-8.)));
    }
    if (tile==6.) {
      rgb = mix(vec3f(.21,1.27,1.48),vec3f(1.6,.29,.12),step(12.,p.y));
      if (p.y>5. && p.y<10. && abs(p.y-8.)>.48 && sin(1.68*u.time)>.98) { rgb=vec3f(.022,.094,.16); }
    }
    if (tile==7.) {
      rgb = mix(vec3f(1.21,.255,.125),vec3f(1.26,1.24,.82),smoothstep(-18.,-14.,p.y));
    }
    let ridges = 1.-select(.133,.026,tile>=4.)*smoothstep(.413,.5,seam);
    rgb += vec3f(.981,.37,.295)*exp(-2.44*abs(abs(p.x)-3.36)-.51*abs(p.y+14.2));
    rgb += vec3f(1.,.608,.331)*.51*pow(saturate(-normal.x+.24*normal.y),9.);
    return pigment(rgb*ridges*(.956+.07*grain));
  }
`
