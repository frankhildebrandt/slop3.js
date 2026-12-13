import { oceanWaves, swellSampler, whitecapsWgsl } from 'slop3.js/webgpu/ocean-waves'

const settings = { mainFrequency: .41, crossFrequency: .67 }
export const sea = oceanWaves(settings)
export const sampleHeight = swellSampler(settings)

export const waves = [sea.phases, sea.ripples, sea.slope, whitecapsWgsl, /* wgsl */ `
  fn oceanSurface(p: vec2f, seconds: f32, swell: f32, chop: f32) -> vec4f {
    let wind = vec2f(.6, -.8);
    let phase = seconds * vec2f(1.26, 1.63);
    let slope = waveSlope(p, wind * .4, seconds, wind, phase,
      vec2f(0.), swell, chop, 0., 2., 1.);
    let foam = windCrests(p, wind, vec2f(0.), seconds, slope.z,
      10., 1., chop, chop * chop, 1.);
    return vec4f(normalize(vec3f(-slope.x, 1., -slope.y)), foam);
  }
`]
