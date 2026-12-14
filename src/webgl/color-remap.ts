/** Recolor painted highlights and shadows while preserving lightness variation. */
export const recolorGlsl = /* glsl */ `
  vec3 s3Recolor(vec3 shade, vec3 tint, vec3 selected) {
    vec3 gain = max(tint, vec3(0.001));
    vec3 shifted = shade * gain / (1.0 - shade + shade * gain);
    float strength = clamp(length(log2(gain)) * 0.4, 0.0, 1.0);
    vec3 luma = vec3(0.2126, 0.7152, 0.0722);
    vec3 toned = selected * dot(shifted, luma) / max(dot(selected, luma), 0.001);
    return mix(shifted, toned, strength * 0.9);
  }
`
