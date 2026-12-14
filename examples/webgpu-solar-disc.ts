import { solarDiscWgsl, skyGradientWgsl } from 'slop3.js/webgpu/solar-disc'

export const sunrise = [solarDiscWgsl, skyGradientWgsl, /* wgsl */ `
  fn morning(ray: vec3f, sun: vec3f, sky: vec3f, horizon: vec3f) -> vec3f {
    let background = skyGradient(ray.y, horizon, sky);
    let visible = smoothstep(-.08, .07, sun.y);
    return background + solarDisc(ray, sun, .05, .054, 1., visible);
  }
`]
