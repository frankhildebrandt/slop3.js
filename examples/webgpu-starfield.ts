import { skyNoiseWgsl, starfieldWgsl } from 'slop3.js/webgpu/starfield'

export const stars = [skyNoiseWgsl, starfieldWgsl, /* wgsl */ `
  fn nightSky(ray: vec3f, seconds: f32) -> vec3f {
    let p = ray.xz / (1. + abs(ray.y));
    let dust = galaxy(ray, p, ray.x + .45, .18, 2.);
    let streak = meteor(ray.xy, 1., vec2f(0., 1.), seconds, .6);
    return dust + vec3f(.73, .88, 1.) * (starField(p, 2.) + streak);
  }
`]
