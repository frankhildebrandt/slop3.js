import { rainbowBandWgsl, skyOpticsWgsl } from 'slop3.js/webgpu/sky-optics'

export const optics = [rainbowBandWgsl, skyOpticsWgsl({ halo: 22 }), /* wgsl */ `
  fn iceAndRain(ray: vec3f, sun: vec3f) -> vec3f {
    // One unit sun direction places the halo and both opposing arcs.
    return weatherSky(ray, sun, 1., 1., vec2f(0., 1.), 0., 0., 0.);
  }
`]
