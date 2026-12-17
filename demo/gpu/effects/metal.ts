/** Shared sky fill and a warm, raking key for painted mechanical parts. */
export const metal = /* wgsl */ `
  fn enamel(v: Surface, light: vec3f) -> vec3f {
    let n = normalize(v.normal);
    let incidence = dot(n,light);
    let shine = saturate(dot(n,normalize(light+vec3f(0.,0.,1.))));
    let body = rgb(v.local.w)*(vec3f(.43,.438,.58)+vec3f(.709,.608,.49)*saturate(incidence));
    let reflected = vec3f(.17,.48,.66)*.42*saturate(-incidence);
    let spark = vec3f(1.,.844,.567)*(.21*pow(shine,22.)+.5*pow(shine,117.));
    return body+reflected+spark+edge(n)*vec3f(.623,.535,.44)*(.47+.44*n.y);
  }
`
