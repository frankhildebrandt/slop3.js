import { eclipseWgsl } from 'slop3.js/webgpu/solar-eclipse'

export const totality = [eclipseWgsl, /* wgsl */ `
  fn eclipsedSun(sky: vec3f, ray: vec3f, sun: vec3f, cover: f32) -> vec3f {
    let r = distance(ray, sun);
    let light = sky + vec3f(1., .67, .34) * (1. - smoothstep(.023, .026, r)) * 3.;
    let occulted = eclipse(light, ray, sun, smoothstep(.45, 1., cover));
    let moon = normalize(sun + vec3f(.06, -.009, 0.) * (1. - cover));
    let shadow = 1. - smoothstep(.0232, .0238, distance(ray, moon));
    return mix(occulted, vec3f(.006, .008, .022), shadow * smoothstep(0., .28, cover));
  }
`]
