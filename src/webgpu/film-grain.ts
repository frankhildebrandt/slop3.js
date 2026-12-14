export const filmGrainWgsl = /* wgsl */ `
  fn filmGrain(color: vec3f, pixel: vec2f, time: f32, grain: f32) -> vec3f {
    let point = pixel + vec2f(fract(time * 7.31) * 113.);
    let noise = fract(fract(dot(point, vec2f(.06711056, .00583715))) * 52.982) - .5;
    let light = dot(color, vec3f(.2126, .7152, .0722));
    return color + vec3f(noise * grain * (light * 4. * (1. - light) + .35));
  }
`
