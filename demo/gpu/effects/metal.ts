/** A soft key, cool bounce, and two narrow studio reflections on lacquered edges. */
export const metal = /* wgsl */ `
  fn enamel(v: Surface, light: vec3f) -> vec3f {
    let n = normalize(v.normal);
    let base = rgb(v.local.w);
    let facing = dot(n,light);
    let reflection = reflect(vec3f(0.,0.,-1.),n);
    let sun = saturate(dot(n,normalize(light+vec3f(0.,0.,1.))));
    let softbox = 1.-smoothstep(.15,.26,abs(reflection.y-.44+.2*reflection.x));
    let strip = 1.-smoothstep(.015,.05,abs(reflection.x+.68-.28*reflection.y));
    let sky = vec3f(.336,.366,.5)+vec3f(.217,.248,.28)*(.5+.5*n.y);
    let diffuse = base*(sky+vec3f(.72,.62,.47)*smoothstep(-.18,1.,facing));
    let bounce = vec3f(.057,.133,.216)*saturate(-facing)+vec3f(.127,.045,.02)*saturate(-n.y);
    let rim = vec3f(.41,.669,.95)*pow(saturate(dot(n,normalize(vec3f(.91,.18,-.21)))),7.);
    let glint = vec3f(1.,.883,.704)*(.19*pow(sun,21.)+.68*pow(sun,159.));
    let coat = (.09*softbox+.14*strip)*(.18+.82*saturate(n.y+.68));
    return diffuse+bounce+glint+coat+rim*.49+edge(n)*vec3f(.5,.4,.32)*saturate(.38+.65*n.y);
  }

  fn alloy(v: Surface) -> vec3f {
    let n = normalize(v.normal);
    let base = rgb(v.local.w);
    let r = reflect(vec3f(0.,0.,-1.),n);
    let band = r.x+.33*r.y;
    let sky = smoothstep(-.19,.67,r.y);
    let brass = base*(.28+.58*sky+.49*smoothstep(-.78,.054,-band));
    let windows = 1.-smoothstep(.07,.24,abs(band+.67));
    let rim = 1.-smoothstep(.02,.07,abs(band-.46));
    let strips = vec3f(1.,.844,.506)*windows*.72+vec3f(.489,.72,1.)*rim*.53;
    let horizon = exp(-16.*abs(r.y-.15))*.31;
    let brush = .039*(hash(floor(v.local.xy*vec2f(54.,1073.)))-.5);
    return brass+strips*(.6+.4*n.y)+edge(n)*base*.72+base*horizon+brush;
  }
`
