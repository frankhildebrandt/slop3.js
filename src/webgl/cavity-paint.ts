/** Tint hollows, lighten ridges and apply soft top lighting to a linear albedo. */
export const cavityPaintGlsl = /* glsl */ `
  vec3 s3CavityPaint(float cavity, float strength, vec3 tint, float up) {
    float crease = clamp(cavity * strength, 0.0, 1.0);
    float ridge = clamp(-cavity * strength, 0.0, 1.0);
    vec3 painted = mix(vec3(1.0), tint, crease) * (1.0 + ridge * 0.22);
    return painted * (0.88 + 0.16 * up);
  }
`
