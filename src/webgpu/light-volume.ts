/** Sample voxel radiance. Alpha attenuates direct light as the volume takes over. */
export const lightVolumeWgsl = /* wgsl */ `
  fn volumeLight(cell: vec3f, size: vec3f, exposure: f32, cover: f32, outdoorGain: f32,
      modulation: f32, radiance: f32, lightField: texture_3d<f32>, linearSampler: sampler) -> vec4f {
    let edge = min(cell, size - cell);
    let inside = smoothstep(1., 5., min(min(edge.x, edge.y), edge.z));
    let cave = inside * (1. - smoothstep(.025, .3, exposure));
    let openAir = inside * (1. - cover) * outdoorGain;
    let field = textureSampleLevel(lightField, linearSampler, cell / size, 0.);
    let light = field.rgb * (field.a * modulation + 1.) * max(cave, openAir) * radiance;
    return vec4f(light, 1. - cave);
  }
`
