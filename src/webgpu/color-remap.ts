/** Shift pigment while preserving the lightness variation in a linear RGB swatch. */
export const recolorWgsl = /* wgsl */ `
  fn recolor(shade: vec3f, tint: vec3f, selected: vec3f) -> vec3f {
    let gain = max(tint, vec3f(.001));
    let shifted = shade * gain / (1. - shade + shade * gain);
    let strength = saturate(length(log2(gain)) * .4);
    let luma = vec3f(.2126, .7152, .0722);
    let toned = selected * dot(shifted, luma) / max(.001, dot(selected, luma));
    return mix(shifted, toned, strength * .9);
  }
`
