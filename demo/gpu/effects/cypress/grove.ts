export const grove = /* wgsl */ `
  @group(0) @binding(1) var shelter: texture_2d<f32>;

  fn insects(p: vec2f, seed: f32) -> vec3f {
    let t = u.time;
    let field = p*vec2f(13.,10.)+vec2f(seed,0.);
    let id = floor(field);
    let h = hash(id);
    let a = vec2f(cos(t*.67+h*31.),sin(t*.89+h*21.))*.29;
    let r = length(fract(field)-.5-a);
    let index = i32(abs(id.x*7.+id.y*3.))%128;
    let density = textureLoad(shelter, vec2i(index,3),0).y;
    let flicker = .58+.42*sin(t*2.14+h*39.);
    let power = (exp(-12.*r)+1.618*exp(-64.*r))*flicker;
    return vec3f(.928,1.27,.318)*power*step(.64,h)*density*(1.-smoothstep(-.1,.29,p.y));
  }

  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = screen(pixel.xy);
    let time = u.time;
    let light = .43+u.knobs.y*.79;
    let fog = u.knobs.x;
    let travel = u.knobs.w+.7*(u.travel-.5);
    let aspect = u.size.x/u.size.y;
    let moon = p-vec2f(-min(.524,.297*aspect),.319)+u.look*.042;
    let shade = vec3f(.026,.039,.144);
    let cyan = vec3f(.277,.883,.817)*light;
    var rgb = mix(cyan,shade,smoothstep(-.17,.46,p.y));
    rgb += .34*light*vec3f(.45,.73,.95)*exp(-4.7*length(moon));
    let stars = (p+.018*u.look)*81.;
    rgb += step(.931,hash(floor(stars)))*exp(-19.*length(fract(stars)-.5));
    rgb += light*vec3f(.918,1.13,.96)*(1.-smoothstep(.068,.069,length(moon)));
    let trail = p.x+.094*u.look.x+.016*sin(2.*travel);
    if (p.y < -.084) {
      let z = 1./(-p.y-.051);
      let x = trail*z;
      let paths = vec2f(x*2.6,z*1.72+time*.41+travel*9.);
      let pave = .18+.6*hash(floor(paths));
      let line = abs(fract(paths)-.5);
      let planks = 1.-smoothstep(.428,.51,max(line.x,line.y));
      let river = vec3f(.061,.117,.204)+vec3f(.253,.533,.532)*pave*planks;
      rgb = mix(river, vec3f(.011,.08,.1),smoothstep(.67,.89,abs(x)));
      rgb += u.knobs.z*vec3f(.947,.252,.052)*exp(-7.*abs(abs(x)-.42))*pave;
      rgb = mix(rgb,cyan,smoothstep(-.183,-.078,p.y)*.91);
    }
    for (var i=0; i<8; i++) {
      let k = f32(i);
      let near = k/7.;
      let pitch = 17.-near*12.;
      let dx = (trail+.013*k*u.look.x+travel*.06*near)*pitch+63.84+k*1.317;
      let field = textureLoad(shelter,vec2i(i32(floor(dx)) & 127,i),0);
      let earth = -.081-.358*near*near+.05*(field.x-.5);
      let elevation = p.y-earth;
      let h = .138+field.w*(.281+near*.94);
      let y = elevation/h;
      let shift = sin(k*4.1+.37*time+dx)*.014*y;
      let r = abs(fract(dx)-.5+shift);
      let branch = y*11.+.107*sin(r*24.+k)+.057*sin(r*76.+k)+.092*sin(r*36.+.35*time);
      let twig = .64+.32*(1.-fract(branch));
      let arms = r-(.51-.472*y)*twig;
      let gap = smoothstep(.082+.387*near*near,.142+.459*near*near,abs(trail));
      let fir = (1.-smoothstep(-.018,.018,arms))*step(.19,y)*step(y,1.);
      let trunk = (1.-smoothstep(.043,.058,r))*(1.-smoothstep(.71,.87,y));
      let shape = gap*max(fir,trunk)*step(0.,y);
      let ink = mix(vec3f(.069,.416,.431),vec3f(.016,.032,.086),near);
      let bark = mix(vec3f(.043,.054,.121),ink,.3+.6*fir);
      let plume = .017+.02*sin(133.*dx+19.*y);
      let rim = vec3f(.152,.536,.362)*field.z*smoothstep(-.079,0.,arms)*fir;
      rgb = mix(rgb,bark+rim*.66+fir*plume,shape);
      let mist = exp(-14.*abs(elevation-.066))*gap;
      rgb = mix(rgb,cyan,(.02+.18*fog)*mist);
    }
    for (var j = 0; j < 4; j++) {
      let layer = f32(j);
      let h = (.105+.034*travel)*exp(.5*layer)*min(1.,1.18*aspect);
      let q = vec2f(trail,p.y+.081+h*.39+.024*u.look.y)/h;
      let col = gate(q,layer,rgb);
      rgb = mix(rgb,col,.34+.219*layer);
    }
    let rays = .56+.3*sin(18.*p.x+4.1*p.y+time*.21)+.14*cos(90.*p.x+21.*p.y+time*.6);
    rgb += vec3f(.071,.166,.162)*rays*light*exp(-4.*abs(moon.x-.21*moon.y));
    let wisps = sin(18.*p.x+time*.39+2.*sin(p.y*43.));
    rgb = mix(rgb,cyan,(.53+.13*wisps)*fog*exp(-8.*abs(p.y+.217+.029*wisps)));
    rgb += insects(p,19.) + .7*insects(p*.69,5.);
    return finish(rgb,pixel.xy);
  }
`
