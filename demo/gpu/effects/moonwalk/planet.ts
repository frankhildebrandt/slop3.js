/** Tilt an oblate gas giant and its ring plane together, including the shadow behind it. */
export const planet = /* wgsl */ `
  fn giant(at: vec2f, sky: vec3f) -> vec3f {
    let p = vec2f(.954*at.x-.298*at.y,.306*at.x+1.017*at.y);
    let r = length(p);
    let a = length(p*vec2f(1.,4.09));
    let sun = normalize(vec3f(-.879,.46,.252));
    let rim = exp(-11.*abs(r-1.));
    var c = sky+vec3f(.417,.132,.276)*exp(-1.41*r);
    if(r < 1.013){
      let z = sqrt(max(.0,1.-dot(p,p)));
      let flow = vec2f(p.x+u.time*.024+.281*z,p.y);
      let storm = skyCloud(flow*vec2f(4.3,17.),1.);
      let latitude = p.y+.018*(storm-.5)+.018*sin(p.x*3.87+4.*p.y);
      let stripe = skyNoise(vec2f(3.2,latitude*21.));
      let belts = skyNoise(vec2f(p.x*.8,latitude*69.));
      let color = mix(vec3f(.824,.256,.127),vec3f(1.124,.875,.571),stripe*.714+belts*.286);
      let light = dot(vec3f(p,z),sun);
      let shade = smoothstep(-.233,.35,light);
      let albedo = mix(vec3f(.15,.077,.246),color*(.68+.46*light),shade);
      let clouds = albedo*(.842+.314*storm+.132*belts);
      let shadow = smoothstep(.042,.095,latitude)*(1.-smoothstep(.167,.21,latitude));
      c = mix(clouds*(1.-shadow*.14),c,smoothstep(.991,1.013,r));
    }
    c += vec3f(1.,.693,.441)*(.373*rim+exp(-102.*abs(r-1.))*.481)*saturate(dot(p,sun.xy));
    if((r>=1. || p.y<0.) && a<2.11){
      let dust = skyNoise(vec2f(76.*a,7.));
      let gap = smoothstep(.015,.033,abs(a-1.784));
      let band = smoothstep(1.24,1.279,a)*(1.-smoothstep(2.069,2.104,a));
      let shadow = .17+.83*smoothstep(.85,1.26,length(vec2f(p.x*.34,p.y*3.88))+.91*step(p.x,0.));
      let ring = mix(vec3f(.231,.107,.253),vec3f(1.22,.817,.479),shadow);
      c = mix(c,ring,band*(.17+.77*gap)*(.523+.556*dust));
    }
    return c;
  }
`
