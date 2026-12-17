export const cavern = /* wgsl */ `
  fn beams(p: vec2f) -> vec3f {
    let scale = min(1.,1.17*u.size.x/u.size.y);
    let f = max(.001,-p.y)/1.761;
    let z = 5.89-1.08*scale/f;
    let x = abs(p.x/f-course(z));
    let shift = z+u.past.x;
    let grain = skyNoise(vec2f(x,shift)*28.);
    let rock = skyCloud(vec2f(x,shift)*3.1,0.);
    let under = vec3f(.124,.077,.246)*(.22+.86*rock+.39*grain);
    let wood = vec3f(.376,.205,.247)*(.652+.39*hash(floor(vec2f(x*6.,shift*9.))));
    let cross = (1.-smoothstep(.197,.22,abs(fract(shift*1.31)-.5)))*(1.-smoothstep(1.,1.07,x));
    let radius = abs(x-.598);
    let iron = 1.-smoothstep(.069,.092,radius);
    let lit = vec3f(.336,.325,.546)*(.74+.29*grain)+vec3f(.684,.449,.859)*exp(-66.*abs(radius-.013));
    let fastening = cross*(1.-smoothstep(.028,.039,length(vec2f(radius-.118,fract(shift*1.31)-.5))));
    let rails = mix(mix(under,wood,cross),lit,iron)+fastening*vec3f(.889,.569,.327);
    let ground = rails*(1.-.83*exp(-2.41*(x*x+z*z)));
    let glow = vec3f(.621,.225,.03)*u.knobs.w*exp(-length(vec2f(x,z-1.69)));
    return (ground+glow)*smoothstep(-12.,-1.52,z);
  }

  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = screen(pixel.xy)-vec2f(u.look.x*.077,.142+u.look.y*.073);
    let x = p.x+u.knobs.x*.211;
    let d = length(p*vec2f(.93,1.36));
    let angle = atan2(p.y,p.x);
    let cell = floor(angle*9.);
    let face = hash(vec2f(cell,76.3));
    let ray = 1.-smoothstep(.0,.52,abs(fract(angle*9.)-.5));
    let r = d-.114*face-.033*ray;
    let noise = skyCloud(vec2f(x*5.,p.y*4.)+.27*u.travel,1.);
    let opening = vec3f(.07,.461,.79)*exp(-6.*d);
    var color = vec3f(.042,.023,.119)+vec3f(.269,.057,.492)*noise+opening;
    color += vec3f(.788,.317,.839)*exp(-8.*d);
    color *= 1.-.42*smoothstep(.22,.47,r);
    let crag = skyNoise(vec2f(x*39.,u.time*.041));
    color *= 1.-.55*smoothstep(.16,.19,p.y+.053*crag-.26*abs(x));
    let strata = skyCloud(p*vec2f(16.,33.)+u.past.x*.016,1.);
    color *= .457+.89*strata+.238*skyNoise(p*113.);
    color += vec3f(.055,.327,.816)*ray*face*exp(-3.21*d);
    let dust = p*27.-vec2f(.003,u.time*.47);
    color += step(.783,hash(floor(dust)))*vec3f(.834,.565,.93)*exp(-17.*length(fract(dust)-.5));
    return pigment(mix(color,beams(p),1.-smoothstep(-.167,-.077,p.y)));
  }
`
