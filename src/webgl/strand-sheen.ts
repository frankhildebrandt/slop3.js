/** Add a pair of anisotropic highlights for hair, fur or brushed fibers. */
export const strandSheenGlsl = /* glsl */ `
  vec3 s3StrandSheen(vec3 normal, vec3 axis, vec3 viewDir, vec3 lightDir,
                     float detail, vec3 base, vec3 lightColor) {
    vec3 strand = normalize(axis - normal * dot(normal, axis) + vec3(1e-4));
    vec3 shifted = normalize(strand + normal * ((detail - 0.9) * 1.6));
    vec3 h = lightDir + viewDir;
    vec3 halfway = dot(h, h) > 0.0 ? normalize(h) : shifted;
    float along = dot(shifted, halfway);
    float band = sqrt(max(0.0, 1.0 - along * along));
    float sheen = pow(band, 20.0) * 0.22 + pow(band, 6.0) * 0.06;
    float facing = max(dot(normal, lightDir), 0.0);
    return lightColor * mix(vec3(1.0, 0.95, 0.85), base * 2.5, 0.7) * sheen * facing;
  }
`
