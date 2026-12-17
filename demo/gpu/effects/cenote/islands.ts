import { skyNoiseWgsl } from 'slop3.js/webgpu/sky-veils'

/** Karst pillars and their reflection share a horizon. Bend the reflected ray with the swell. */
export const islands = skyNoiseWgsl + /* wgsl */ `
  const waterline = .038;

  fn karst(p: vec2f, sun: vec2f) -> vec3f {
    let light = length(p-sun);
    let vapour = skyCloud(p*vec2f(3.7,17.1)+vec2f(u.time*.015,6.),1.);
    let sky = mix(vec3f(1.19,.728,.56),vec3f(.187,.51,.881),smoothstep(.14,.528,p.y));
    let cloud = mix(vec3f(.621,.587,.791),vec3f(1.22,.939,.728),vapour);
    var rgb = mix(sky,cloud,smoothstep(.43,.789,vapour));
    rgb += vec3f(.978,.668,.433)*exp(-7.3*light)+.81*(1.-smoothstep(.071,.073,light));
    for (var i=0; i<4; i++) {
      let k = f32(i);
      let x = (p.x+.01*u.look.x*k+.13*u.travel)*4.7+15.3*k;
      let crag = skyNoise(vec2f(13.*x,1.9*k));
      let ridge = .071*cos(2.7*x+.97*sin(x))+.031*sin(8.*x)+.015*sin(18.*x)+.027*crag;
      let h = .183-.042*k+ridge+.004*cos(118.*x);
      let slope = skyCloud(vec2f(4.5*x+p.y*.89,p.y*6.),0.);
      let shelf = exp(-79.*abs(h-p.y));
      let sunlight = smoothstep(.47,.81,slope+.31*crag-.16*sign(p.x-sun.x)*cos(8.*x));
      let rock = mix(vec3f(.047,.208,.313),vec3f(.419,.583,.484),sunlight);
      let jungle = mix(vec3f(.023,.256,.264),vec3f(.597,.727,.384),sunlight);
      let fog = saturate(.66-.206*k+.51*exp(-19.*abs(p.y-waterline))+.57*exp(-6.*light));
      let cliff = mix(mix(rock,jungle,shelf),vec3f(.774,.819,.921),fog);
      rgb = mix(rgb,cliff,1.-smoothstep(h,h+.002,p.y));
    }
    return rgb;
  }

  @fragment fn fragment(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let p = screen(pixel.xy);
    let sun = vec2f(min(.419,.318*u.size.x/u.size.y),.276)-.033*u.look;
    if (p.y > waterline) { return pigment(karst(p,sun)); }
    let depth = waterline-p.y;
    let a = 1./(.118+depth);
    let t = u.time*.21;
    let wave = skyCloud(vec2f(p.x*a*7.-t,a*16.+t),0.);
    let chop = skyNoise(vec2f(p.x*a*17.+t,47.*a-t));
    let swell = .69*wave+.31*chop-.47;
    let mirror = vec2f(p.x+.145*swell,waterline+depth*(.72+1.63*swell));
    let reflection = karst(mirror,sun);
    let glint = exp(-9.8*abs(mirror.x-sun.x)) * smoothstep(.058,.219,swell);
    let shallow = vec3f(.084,.769,.837);
    let ocean = mix(shallow,vec3f(.014,.205,.423),smoothstep(.03,.61,depth));
    var rgb = mix(ocean,reflection,.69*exp(-6.*depth)+.108)+.18*swell;
    rgb += vec3f(1.51,1.32,.813)*(glint+.265*exp(-8.*length(mirror-sun)));
    rgb *= 1.-.56*exp(-dot(p*vec2f(3.,4.)+vec2f(0.,1.),p*vec2f(3.,4.)+vec2f(0.,1.)));
    return pigment(rgb);
  }
`
