export const solarDiscWgsl = /* wgsl */ `
  fn solarDisc(ray: vec3f, sun: vec3f, inner: f32, outer: f32, daylight: f32, visible: f32) -> vec3f {
    let disk = 1. - smoothstep(inner, outer, distance(ray, sun));
    let glow = pow(max(dot(ray, sun), 0.), 78.) * .4;
    return vec3f(1., .76, .45) * (disk * 5. + glow) * daylight * visible;
  }
`

export const skyGradientWgsl = /* wgsl */ `
  fn skyGradient(elevation: f32, horizon: vec3f, zenith: vec3f) -> vec3f {
    return mix(horizon, zenith, sqrt(saturate(elevation)));
  }
`
