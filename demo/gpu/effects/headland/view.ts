export const view = /* wgsl */ `
  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = screen(pixel.xy);
    let sky = motion.data[0]; let storm = motion.data[1];
    let h = p.y+.209;
    let star = vec2f(-.052,.981)*.235*min(1.,1.169*u.size.x/u.size.y);
    let r = length(p-star);
    let theta = 2.723 + .342*u.time + u.travel*.728;
    let beam = p-star;
    let depth = abs(beam.x);
    let aim = beam.y-.226*beam.x*sin(theta);
    let cone = 1.-smoothstep(.021,.029+depth*.153,abs(aim));
    var c = mix(vec3f(.221,.384,.531),vec3f(.043,.047,.155),smoothstep(.023,.66,h));
    for (var i=0;i<3;i++) {
      let k=f32(i);
      let s = p.x*(4.+4.21*k)+k+.25*u.time;
      let cloud = mix(hash(vec2f(floor(s),k+2.)),hash(vec2f(1.+floor(s),k+2.)),smoothstep(.0,1.,fract(s)));
      let y = p.y+.16*k+.081*cloud+.113*storm.y;
      c = mix(c,vec3f(.061,.098,.218)+.041*k,.51*smoothstep(.33,.466,y));
    }
    c += vec3f(.38,.417,.533)*sky.z;
    if(sky.z>.016) {
      let s = p.y*31.;
      let dx = mix(hash(vec2f(5.,floor(s))),hash(vec2f(5.,floor(s)+1.)),fract(s));
      c += sky.z*exp(-abs(p.x-.416*cos(sky.w)+.138*p.y+dx*.043)*390.)*5.;
    }
    if(h<0.){
      let u0 = p.x*46.+.83*sin(h*76.);
      let wave = cos(u0+sin(2.4*u.time)+h*12.)+sin(141.*h-u.time*2.7+.51*cos(u0));
      c = vec3f(.058,.148,.269)+vec3f(.087,.156,.176)*wave*.447;
      c += vec3f(.526,.344,.152)*exp(-abs(p.x-.05*wave)*11.8)*saturate(wave);
      c += pow(saturate(wave-.8),3.)*.244;
    }
    let layer = (p+vec2f(.164*p.y,u.time*1.531))*vec2f(193.,15.);
    let rain = step(1.-.24*sky.y,hash(floor(layer)))*step(.824,fract(layer.x));
    c += rain*.386*(1.-fract(layer.y));
    c += vec3f(.924,.699,.255)*(.746*exp(-r*9.5)+.823*cone*exp(-depth*2.7));
    return finish(c,pixel.xy);
  }
`
