import { waterTravelWgsl, waterBodyWgsl, waterOpacityWgsl } from 'slop3.js/webgpu/water-absorption'

export const absorption = [waterTravelWgsl, waterBodyWgsl, waterOpacityWgsl, /* wgsl */ `
  fn lagoon(column: f32, facing: f32, fresnel: f32, foam: f32) -> vec4f {
    let path = waterTravel(column, facing);
    let shallow = vec3f(.04, .62, .49);
    let body = waterBody(shallow, smoothstep(5., 14., column), 0., path, 1.);
    return vec4f(body, waterOpacity(path, fresnel, foam));
  }
`]
