/** Cotangent frame with a shared scale for both axes. Use derivatives of the unshifted coordinates. */
export const tangentFrameGlsl = /* glsl */ `
  mat3 s3TangentFrame(vec2 dx, vec2 dy, vec3 q0, vec3 q1, vec3 normal) {
    vec3 q1perp = cross(q1, normal), q0perp = cross(normal, q0);
    vec3 tangent = q1perp * dx.x + q0perp * dy.x;
    vec3 bitangent = q1perp * dx.y + q0perp * dy.y;
    float frame = max(dot(tangent, tangent), dot(bitangent, bitangent));
    float scale = frame > 0. ? inversesqrt(frame) : 0.;
    return mat3(tangent * scale, bitangent * scale, normal);
  }
`

/** Decode RG and combine a signed micro slope. Keep the original height for additive grain. */
export const tangentNormalGlsl = /* glsl */ `
  vec3 s3TangentNormal(vec2 encoded, vec2 microNormal, float microBlend) {
    vec2 slope = encoded * 2.0 - 1.0;
    vec2 combined = slope + microNormal;
    vec2 heightSlope = microBlend > 0.0 ? combined : slope;
    return vec3(combined, sqrt(max(0.0, 1.0 - dot(heightSlope, heightSlope))));
  }
`
