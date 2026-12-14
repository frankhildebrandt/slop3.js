/** Tint distance fog with the sky gradient, low clouds and a thin ocean horizon. */
export const horizonHazeWgsl = /* wgsl */ `
  fn horizonHaze(elevation: f32, horizon: vec3f, zenith: vec3f, mist: vec3f, cloudiness: f32,
      lowFog: f32, overcast: f32, seaLevel: f32) -> vec3f {
    let sky = mix(horizon, zenith, sqrt(saturate(elevation)));
    let haze = max(max(smoothstep(.11, .82, cloudiness) * mix(1., .55, smoothstep(.015, .66, elevation)),
      lowFog * (1. - smoothstep(0., .19, elevation))), overcast);
    let fog = mix(mist, zenith, smoothstep(.01, .72, elevation) * .47);
    let sea = (1. - smoothstep(-.0013, .0013, elevation - seaLevel)) * (1. - haze * .55);
    return mix(sky, fog, haze) * mix(vec3f(1.), vec3f(.77,.86,.94), sea);
  }
`
