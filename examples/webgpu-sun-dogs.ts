import { sunDogsWgsl } from 'slop3.js/webgpu/sun-dogs'

export const ice = [sunDogsWgsl, /* wgsl */ `
  fn iceRing(ray: vec3f, sun: vec3f, density: f32) -> vec3f {
    let red = sunDogs(ray, sun, .378).r;
    let green = sunDogs(ray, sun, .383).g;
    let blue = sunDogs(ray, sun, .388).b;
    return vec3f(red, green, blue) * density;
  }
`]
