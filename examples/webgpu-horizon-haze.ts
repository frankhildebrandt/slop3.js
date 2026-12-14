import { horizonHazeWgsl } from 'slop3.js/webgpu/horizon-haze'

export const dusk = [horizonHazeWgsl, /* wgsl */ `
  fn twilight(elevation: f32, fog: f32) -> vec3f {
    let sunset = vec3f(1.75, .56, .14);
    let zenith = vec3f(.008, .024, .091);
    let mist = vec3f(.56, .19, .23);
    return horizonHaze(elevation, sunset, zenith, mist, .38, fog, .05, .018);
  }
`]
