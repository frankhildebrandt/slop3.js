/** Sample a repeating 3D noise texture twice. The red channel stores density in [0, 1]. */
export const cloudProfileGlsl = /* glsl */ `
  vec2 s3CloudProfile(highp sampler3D field, vec3 p) {
    float broad = texture(field, (p + 14.0) / 64.0).r;
    float fine = texture(field, (p * 2.85 - 6.7) / 64.0).r;
    return vec2(broad, broad * .69 + fine * .31);
  }
`

/** Shape a pair of broad and fine noise samples using relative height and cloud coverage. */
export const cloudDensityGlsl = /* glsl */ `
  float s3CloudDensity(vec2 profile, float height, float cover) {
    float shape = smoothstep(0.0, .22, height) * (1.0 - smoothstep(.45 + profile.x * .22, 1.0, height));
    float lower = mix(.75, .23, cover);
    return smoothstep(lower, lower + .19, profile.y) * shape;
  }
`
