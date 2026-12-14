/** Contrast-adaptive sharpening for a cross of five display samples. Use a strength from zero to one. */
export const sharpenGlsl = /* glsl */ `
  vec3 s3Sharpen(vec3 center, vec3 north, vec3 south, vec3 east, vec3 west, float strength) {
    vec3 low = min(center, min(min(north, south), min(east, west)));
    vec3 high = max(center, max(max(north, south), max(east, west)));
    vec3 amplitude = sqrt(clamp(min(low, 1.0 - high) / max(high, 1e-4), 0.0, 1.0));
    vec3 lobe = -amplitude / mix(8.0, 5.0, strength);
    return clamp((center + (north + south + east + west) * lobe) / (1.0 + 4.0 * lobe), 0.0, 1.0);
  }
`
