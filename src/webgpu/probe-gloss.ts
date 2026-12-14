/** Sample a prefiltered cubemap with roughness-dependent mip and Fresnel weighting. */
export const probeGlossWgsl = /* wgsl */ `
  fn probeGloss(eye: vec3f, n: vec3f, roughness: f32, exposure: f32, probe: texture_cube<f32>,
      linearSampler: sampler, minMip: f32, mipSpan: f32, signX: f32) -> vec3f {
    let reflected = reflect(-eye, n);
    let sky = textureSampleLevel(probe, linearSampler, vec3f(signX * reflected.x, reflected.yz), roughness * mipSpan + minMip);
    let fresnel = pow(1. - saturate(dot(eye, n)), 5.) * .85 + .04;
    return sky.rgb * fresnel * (1. - roughness * .85) * exposure;
  }
`
