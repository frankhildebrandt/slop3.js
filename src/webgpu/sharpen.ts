export const sharpenWgsl = /* wgsl */ `
  fn sharpen(center: vec3f, north: vec3f, south: vec3f, east: vec3f, west: vec3f, width: f32) -> vec3f {
    let low = min(min(center, min(north, south)), min(east, west));
    let high = max(max(center, max(north, south)), max(east, west));
    let a = saturate(min(low, 1. - high) / max(high, vec3f(.0001)));
    let lobe = sqrt(a) / -max(4.01, width);
    return saturate((center + (north + south + east + west) * lobe) / (lobe * 4. + 1.));
  }
`
